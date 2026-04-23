# GC CLS Admin

GC CLS 的轻量运维前端骨架，覆盖：

- 集群管理
- CLS 配置管理
- 消费者管理
- 任务管理
- 失败日志概览

## 启动

```bash
npm install
npm run dev
```

默认代理：

- 前端端口：`5178`
- 后端目标：`http://localhost:8080`

可通过环境变量覆盖：

```bash
VITE_API_TARGET=http://localhost:8081 npm run dev
```


## 学习导读

- 项目结构与学习文档：`docs/CLS前端项目分析教学文档.md`
