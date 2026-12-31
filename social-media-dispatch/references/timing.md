# 当地时刻与后台回读

如有 Node.js 18+，将本次已选账号的计划写在当前作品目录，用以下命令离线计算。只读 JSON，输出到标准输出。没有 Node 时使用等价的 IANA 时区库。工具不会读取账号、上传作品或写入排期。

```sh
node "<skill>/scripts/plan.cjs" "<project>/dispatch.json"
```

```json
{
  "brand": "示例空间",
  "work": "demo-01",
  "date": "2027-01-02",
  "displayZones": ["Asia/Shanghai", "Europe/Paris"],
  "targets": [
    {"platform":"dy", "account":"样例中文号", "time":"19:00", "zone":"Asia/Shanghai"},
    {"platform":"ig", "account":"@demo", "time":"19:00", "zone":"Europe/Paris",
      "readback":{"local":"2027-01-03T02:00", "zone":"Asia/Shanghai"}}
  ]
}
```

- `date` 是目标当地日期，单行可覆盖。今天或明天根据用户指定的基准日历换成具体日期。未指定基准时遵从当前品牌的约定。用户明确同一瞬间发布时，先把该瞬间换算到各目的时区。示例中的时间、账号和日期没有默认效力。
- 账号 ID 与平台类型分开提供。填写目标 IANA 时区和 24 小时制时间。暂缓行可填 `"skip":true`。首次运行省略 `readback`。提交前或查回执时，把页面实际显示的日期、时间与该页面采用的真实时区填入 `readback` 再算。不要将目标时区直接当成页面时区。
- 逐行看 `check`、`matches` 和 `error`。时刻不符、已过期、夏令时冲突、重复账号或数据错误只阻塞对应行，先核实。回读时刻相同仍须单独验证作品、状态、封面及是否重复。脚本不读取发布授权。没有平台回执不能用时间计算结果冒充已定时。
- 可选品牌配置只在当前项目或技能外的私有目录保存。使用 `brand`、`aliases`、`accountSource`、`scheduleRules`、`visual`、`review` 等记录该品牌已确认偏好。生成任务 JSON 时按实际目标展开，不把档案中的可用平台都当作勾选或授权。
