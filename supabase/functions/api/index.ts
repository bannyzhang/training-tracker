import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { compare, hash } from 'https://deno.land/x/bcrypt@v0.4.1/mod.ts';
import * as jwt from 'https://deno.land/x/djwt@v2.8/mod.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, PUT, DELETE, OPTIONS',
};

const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const createJWT = async (payload: any) => {
  const key = await jwt.createSecretKey(Deno.env.get('JWT_SECRET') || 'your-secret-key');
  return await jwt.create({ alg: 'HS256', typ: 'JWT' }, payload, key);
};

const verifyJWT = async (token: string) => {
  try {
    const key = await jwt.createSecretKey(Deno.env.get('JWT_SECRET') || 'your-secret-key');
    return await jwt.verify(token, key);
  } catch (error) {
    return null;
  }
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    let authUser = null;
    const authHeader = req.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      authUser = await verifyJWT(token);
    }

    if (path === '/auth/login' && method === 'POST') {
      const body = await req.json();
      const { phone, password } = body;

      const { data: user, error } = await supabaseClient
        .from('users')
        .select('*')
        .eq('phone', phone)
        .single();

      if (error || !user) {
        return new Response(JSON.stringify({ error: '用户不存在' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const passwordMatch = await compare(password, user.password);
      if (!passwordMatch) {
        return new Response(JSON.stringify({ error: '密码错误' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const token = await createJWT({ id: user.id, role: user.role, phone: user.phone });

      return new Response(JSON.stringify({ token, user: { ...user, password: undefined } }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/auth/admin/login' && method === 'POST') {
      const body = await req.json();
      const { username, password } = body;

      const { data: user, error } = await supabaseClient
        .from('users')
        .select('*')
        .eq('phone', username)
        .eq('role', 'admin')
        .single();

      if (error || !user) {
        return new Response(JSON.stringify({ error: '管理员不存在' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const passwordMatch = await compare(password, user.password);
      if (!passwordMatch) {
        return new Response(JSON.stringify({ error: '密码错误' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const token = await createJWT({ id: user.id, role: user.role, phone: user.phone });

      return new Response(JSON.stringify({ token, user: { ...user, password: undefined } }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (!authUser && path !== '/auth/login' && path !== '/auth/admin/login') {
      return new Response(JSON.stringify({ error: '未授权' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/auth/me' && method === 'GET') {
      const { data: user, error } = await supabaseClient
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '获取用户信息失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify({ ...user, password: undefined }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/students' && method === 'GET' && authUser.role === 'admin') {
      const { data: students, error } = await supabaseClient
        .from('users')
        .select('*')
        .eq('role', 'student');

      if (error) {
        return new Response(JSON.stringify({ error: '获取学员列表失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(students.map(s => ({ ...s, password: undefined }))), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/students' && method === 'POST' && authUser.role === 'admin') {
      const body = await req.json();
      const { name, phone, password, project } = body;

      const hashedPassword = await hash(password, 10);
      const newStudent = {
        id: generateId(),
        name,
        phone,
        password: hashedPassword,
        role: 'student',
        project,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabaseClient
        .from('users')
        .insert(newStudent)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '添加学员失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify({ ...data, password: undefined }), {
        status: 201,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path.startsWith('/students/') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[2];
      const body = await req.json();

      const { data, error } = await supabaseClient
        .from('users')
        .update(body)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '更新学员信息失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify({ ...data, password: undefined }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path.startsWith('/students/') && method === 'DELETE' && authUser.role === 'admin') {
      const id = path.split('/')[2];

      const { error } = await supabaseClient
        .from('users')
        .delete()
        .eq('id', id);

      if (error) {
        return new Response(JSON.stringify({ error: '删除学员失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/nodes' && method === 'GET') {
      const { data: nodes, error } = await supabaseClient
        .from('nodes')
        .select('*')
        .order('date', { ascending: true });

      if (error) {
        return new Response(JSON.stringify({ error: '获取节点列表失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(nodes), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/nodes/published' && method === 'GET') {
      const { data: nodes, error } = await supabaseClient
        .from('nodes')
        .select('*')
        .eq('status', 'published')
        .order('date', { ascending: true });

      if (error) {
        return new Response(JSON.stringify({ error: '获取节点列表失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(nodes), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/nodes' && method === 'POST' && authUser.role === 'admin') {
      const body = await req.json();
      const newNode = {
        id: generateId(),
        ...body,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabaseClient
        .from('nodes')
        .insert(newNode)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '添加节点失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(data), {
        status: 201,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path.startsWith('/nodes/') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[2];
      const body = await req.json();

      const { data, error } = await supabaseClient
        .from('nodes')
        .update(body)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '更新节点失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path.startsWith('/nodes/') && path.endsWith('/toggle') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[2];
      
      const { data: node } = await supabaseClient
        .from('nodes')
        .select('*')
        .eq('id', id)
        .single();

      const newStatus = node.status === 'published' ? 'hidden' : 'published';

      const { data, error } = await supabaseClient
        .from('nodes')
        .update({ status: newStatus })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '切换节点状态失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path.startsWith('/nodes/') && method === 'DELETE' && authUser.role === 'admin') {
      const id = path.split('/')[2];

      const { error } = await supabaseClient
        .from('nodes')
        .delete()
        .eq('id', id);

      if (error) {
        return new Response(JSON.stringify({ error: '删除节点失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/assignments' && method === 'GET' && authUser.role === 'admin') {
      const { data: assignments, error } = await supabaseClient
        .from('assignments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return new Response(JSON.stringify({ error: '获取作业列表失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(assignments), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/assignments/student' && method === 'GET') {
      const { data: assignments, error } = await supabaseClient
        .from('assignments')
        .select('*')
        .eq('student_id', authUser.id)
        .order('created_at', { ascending: false });

      if (error) {
        return new Response(JSON.stringify({ error: '获取作业列表失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(assignments), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/assignments' && method === 'POST') {
      const formData = await req.formData();
      const studentId = formData.get('studentId') as string;
      const studentName = formData.get('studentName') as string;
      const nodeId = formData.get('nodeId') as string;
      const nodeTitle = formData.get('nodeTitle') as string;

      const newAssignment = {
        id: generateId(),
        student_id: studentId,
        student_name: studentName,
        node_id: nodeId,
        node_title: nodeTitle,
        status: 'submitted',
        submitted_date: new Date().toISOString(),
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabaseClient
        .from('assignments')
        .insert(newAssignment)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '提交作业失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(data), {
        status: 201,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path.startsWith('/assignments/') && path.endsWith('/grade') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[2];

      const { data, error } = await supabaseClient
        .from('assignments')
        .update({ status: 'graded' })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '批改作业失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path.startsWith('/assignments/') && method === 'DELETE' && authUser.role === 'admin') {
      const id = path.split('/')[2];

      const { error } = await supabaseClient
        .from('assignments')
        .delete()
        .eq('id', id);

      if (error) {
        return new Response(JSON.stringify({ error: '删除作业失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/project' && method === 'GET') {
      const { data: setting, error } = await supabaseClient
        .from('project_settings')
        .select('*')
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: '获取项目设置失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(setting), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    if (path === '/project' && method === 'PUT' && authUser.role === 'admin') {
      const body = await req.json();
      const { data: existingSetting } = await supabaseClient
        .from('project_settings')
        .select('*')
        .single();

      let result;
      if (existingSetting) {
        const { data, error } = await supabaseClient
          .from('project_settings')
          .update({ ...body, updated_at: new Date().toISOString() })
          .eq('id', existingSetting.id)
          .select()
          .single();
        result = { data, error };
      } else {
        const { data, error } = await supabaseClient
          .from('project_settings')
          .insert({
            id: generateId(),
            ...body,
            updated_at: new Date().toISOString()
          })
          .select()
          .single();
        result = { data, error };
      }

      if (result.error) {
        return new Response(JSON.stringify({ error: '更新项目设置失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      return new Response(JSON.stringify(result.data), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    return new Response(JSON.stringify({ error: '未找到接口' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });

  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
});
