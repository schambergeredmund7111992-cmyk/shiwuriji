# TRAE 项目启动说明

打开当前项目根目录，不要单独打开 src 或 dist。

1. npm ci
2. npm run dev
3. 在 TRAE 打开 http://localhost:4173/#records 预览。
4. npm run build 验证构建。
5. 通过 TRAE 内置一键部署发布：Vite / npm run build / build。

保留所有功能。dist 是实际页面源码；build 是可重新生成的部署输出。不要删除 dist。不要运行旧的抠图库重建脚本来替代普通构建。部署配置已在 vercel.json。
