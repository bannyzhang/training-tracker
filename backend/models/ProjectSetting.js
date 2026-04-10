const mongoose = require('mongoose');

const projectSettingSchema = new mongoose.Schema({
  projectName: {
    type: String,
    default: '产品经理培训项目',
  },
  companyName: {
    type: String,
    default: '示例公司',
  },
  description: {
    type: String,
    default: '本项目旨在培养具备产品思维、设计能力和项目管理能力的全栈产品经理。通过系统的理论学习和实战项目训练，帮助学员快速成长为优秀的产品经理。',
  },
  objectives: {
    type: [String],
    default: [
      '掌握产品设计方法论和工具',
      '具备用户研究和需求分析能力',
      '提升产品原型设计和交互设计能力',
      '掌握项目管理和团队协作技巧'
    ],
  },
  duration: {
    type: String,
    default: '6个月',
  },
  totalNodes: {
    type: Number,
    default: 12,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

const ProjectSetting = mongoose.model('ProjectSetting', projectSettingSchema);

module.exports = ProjectSetting;