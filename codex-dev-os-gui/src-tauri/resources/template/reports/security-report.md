# SECURITY REPORT

> 由 `reviewer-agent` 在安全审查时追加写入。

<!--
## Security Audit @ [ISO-8601]

### 范围
- Files: ...

### 检查项
| 类别 | 结果 | 细节 |
|-----|------|------|
| SQL 注入       | ✅ | |
| XSS            | ✅ | |
| CSRF           | ⚠️ | 缺 token 校验 |
| 鉴权绕过       | ✅ | |
| 秘钥硬编码     | ❌ | src/config.ts:12 |
| 依赖 CVE       | ✅ | |
| 输入校验       | ⚠️ | |
| 日志脱敏       | ✅ | |

### 必改项 / 建议
- ...
-->
