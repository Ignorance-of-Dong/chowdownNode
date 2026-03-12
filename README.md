# 家庭点餐助手 - 后端服务

基于 Node.js + Express + MySQL 的家庭点餐系统后端 API。

## 技术栈

- **Node.js** - 运行环境
- **Express** - Web 框架
- **MySQL2** - 数据库驱动
- **JWT** - 身份认证
- **微信小程序登录** - 用户认证

## 项目结构

```
backend/
├── config/          # 配置文件
├── controllers/     # 控制器
├── middlewares/     # 中间件
├── models/          # 数据模型
├── routes/          # 路由定义
├── utils/           # 工具函数
├── api/             # API 相关
├── server.js        # 入口文件
├── app.js           # 小程序入口
└── .env.example     # 环境变量示例
```

## 快速开始

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入实际配置
```

### 3. 启动服务

```bash
npm start
# 或
node server.js
```

服务默认运行在 `http://localhost:3000`

## API 接口

| 路径 | 说明 |
|------|------|
| `/api/health` | 健康检查 |
| `/api/auth` | 认证相关 |
| `/api/users` | 用户管理 |
| `/api/dishes` | 菜品管理 |
| `/api/orders` | 订单管理 |

## Nginx 配置

`nginx/familyrice.site.conf` 包含了完整的 Nginx 配置：
- HTTP 到 HTTPS 重定向
- SSL/TLS 配置
- 静态文件服务
- API 反向代理

## 注意事项

⚠️ **安全提示**：
- 不要提交 `.env` 文件到版本控制
- 生产环境请使用强密码和安全的 JWT_SECRET
- 定期更新依赖包

## License

MIT
