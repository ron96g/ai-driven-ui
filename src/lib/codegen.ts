/**
 * Code snippet generators for the "Try It Out" panel.
 *
 * Each function takes endpoint metadata and returns a ready-to-copy code string.
 */

interface CodegenInput {
  method: string;
  path: string;
  requestBody?: string;
  baseUrl?: string;
}

const DEFAULT_BASE = "https://api.devluminary.io";

export function generateCurl({ method, path, requestBody, baseUrl = DEFAULT_BASE }: CodegenInput): string {
  const url = `${baseUrl}${path}`;
  let cmd = `curl -X ${method} \\\n  ${url} \\\n  -H "Authorization: Bearer sk_live_••••••••••••••••" \\\n  -H "Content-Type: application/json"`;
  if (requestBody) {
    cmd += ` \\\n  -d '${requestBody.replace(/\n/g, " ")}'`;
  }
  return cmd;
}

export function generateJavaScript({ method, path, requestBody, baseUrl = DEFAULT_BASE }: CodegenInput): string {
  const url = `${baseUrl}${path}`;
  const hasBody = !!requestBody;

  let code = `const response = await fetch("${url}", {\n  method: "${method}",\n  headers: {\n    "Authorization": "Bearer sk_live_••••••••••••••••",\n    "Content-Type": "application/json",\n  },`;
  if (hasBody) {
    code += `\n  body: JSON.stringify(${requestBody.replace(/\n/g, "\n  ")}),`;
  }
  code += `\n});\n\nconst data = await response.json();\nconsole.log(data);`;
  return code;
}

export function generatePython({ method, path, requestBody, baseUrl = DEFAULT_BASE }: CodegenInput): string {
  const url = `${baseUrl}${path}`;
  const hasBody = !!requestBody;

  let code = `import requests\n\nresponse = requests.${method.toLowerCase()}(\n    "${url}",\n    headers={\n        "Authorization": "Bearer sk_live_••••••••••••••••",\n        "Content-Type": "application/json",\n    },`;
  if (hasBody) {
    code += `\n    json=${requestBody.replace(/\n/g, "\n    ")},`;
  }
  code += `\n)\n\nprint(response.json())`;
  return code;
}

export function generateGo({ method, path, requestBody, baseUrl = DEFAULT_BASE }: CodegenInput): string {
  const url = `${baseUrl}${path}`;
  const hasBody = !!requestBody;

  let code = `package main\n\nimport (\n\t"fmt"\n\t"io"\n\t"net/http"`;
  if (hasBody) {
    code += `\n\t"strings"`;
  }
  code += `\n)\n\nfunc main() {`;
  if (hasBody) {
    code += `\n\tbody := strings.NewReader(\`${requestBody}\`)`;
    code += `\n\treq, _ := http.NewRequest("${method}", "${url}", body)`;
  } else {
    code += `\n\treq, _ := http.NewRequest("${method}", "${url}", nil)`;
  }
  code += `\n\treq.Header.Set("Authorization", "Bearer sk_live_••••••••••••••••")`;
  code += `\n\treq.Header.Set("Content-Type", "application/json")\n`;
  code += `\n\tresp, _ := http.DefaultClient.Do(req)`;
  code += `\n\tdefer resp.Body.Close()\n`;
  code += `\n\tdata, _ := io.ReadAll(resp.Body)`;
  code += `\n\tfmt.Println(string(data))`;
  code += `\n}`;
  return code;
}

export type CodeLanguage = "curl" | "javascript" | "python" | "go";

export const CODE_LANGUAGES: { id: CodeLanguage; label: string; icon: string }[] = [
  { id: "curl", label: "cURL", icon: "terminal" },
  { id: "javascript", label: "JavaScript", icon: "javascript" },
  { id: "python", label: "Python", icon: "code" },
  { id: "go", label: "Go", icon: "code_blocks" },
];

const GENERATORS: Record<CodeLanguage, (input: CodegenInput) => string> = {
  curl: generateCurl,
  javascript: generateJavaScript,
  python: generatePython,
  go: generateGo,
};

export function generateSnippet(language: CodeLanguage, input: CodegenInput): string {
  return GENERATORS[language](input);
}
