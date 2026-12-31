// The same pattern and message as sql_tool.py in nyc-taxi-insight-agent.
const SAFE_SQL = /^\s*(WITH|SELECT)\b/i;

export function checkSql(sql: string) {
  const allowed = SAFE_SQL.test(sql);
  const statements = sql.split(";").filter(part => part.trim()).length;
  return { allowed, message: allowed ? "" : "ERROR: Only SELECT/WITH queries are allowed.", gap: allowed && statements > 1 };
}
