# TECH NOTES

> 技术规范沉淀。仅在有新规范时更新。

## API Response Standard (示例，按实际项目改)

```json
{
  "code": 0,
  "message": "ok",
  "data": { }
}
```

## 错误码约定
- `0`: 成功
- `1xxx`: 业务错误
- `2xxx`: 权限错误
- `5xxx`: 系统错误

## 命名约定
- 文件: `kebab-case`
- 类: `PascalCase`
- 函数 / 变量: `camelCase`
- 常量: `UPPER_SNAKE_CASE`
