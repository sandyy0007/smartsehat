$footerCss = @"
/* Footer styles */
footer.bg-gradient-to-r {
  background: linear-gradient(to right, #2563eb, #1e40af);
  color: white;
  padding: 3rem 1rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

footer .max-w-6xl {
  max-width: 72rem;
  margin-left: auto;
  margin-right: auto;
  padding-left: 1rem;
  padding-right: 1rem;
}

footer .grid {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 2rem;
}

@media (min-width: 768px) {
  footer .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

footer h3, footer h4 {
  font-weight: 700;
  margin-bottom: 1rem;
}

footer p, footer ul, footer span {
  color: #bfdbfe;
  font-size: 0.875rem;
}

footer ul {
  list-style: none;
  padding: 0;
}

footer ul li {
  margin-bottom: 0.5rem;
}

footer ul li a {
  color: #bfdbfe;
  text-decoration: none;
  transition: color 0.3s ease;
}

footer ul li a:hover {
  color: white;
}

footer .flex {
  display: flex;
  align-items: center;
}

footer .space-x-4 > * + * {
  margin-left: 1rem;
}

footer .space-x-6 > * + * {
  margin-left: 1.5rem;
}

footer .text-blue-200 {
  color: #bfdbfe;
}

footer .text-blue-100 {
  color: #dbeafe;
}

footer .text-blue-300 {
  color: #93c5fd;
}

footer .border-t {
  border-top: 1px solid #3b82f6;
}

footer .transition-colors {
  transition: color 0.3s ease;
}

footer a:hover {
  color: white;
}

footer .text-sm {
  font-size: 0.875rem;
}

footer .text-xl {
  font-size: 1.25rem;
}

footer .font-bold {
  font-weight: 700;
}

footer .font-semibold {
  font-weight: 600;
}

footer .gap-2 {
  gap: 0.5rem;
}

footer .p-6 {
  padding: 1.5rem;
}

footer .py-12 {
  padding-top: 3rem;
  padding-bottom: 3rem;
}

footer .px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}

footer .mt-8 {
  margin-top: 2rem;
}

footer .pt-6 {
  padding-top: 1.5rem;
}

footer .hover\:text-white:hover {
  color: white;
}

footer .text-center {
  text-align: center;
}

footer .items-center {
  align-items: center;
}

footer .justify-center {
  justify-content: center;
}

footer .flex-col {
  flex-direction: column;
}

footer .md\:flex-row {
  flex-direction: row;
}

footer .md\:mt-0 {
  margin-top: 0;
}

footer .space-y-2 > * + * {
  margin-top: 0.5rem;
}

footer .space-y-4 > * + * {
  margin-top: 1rem;
}

footer .text-red-400 {
  color: #f87171;
}

footer .w-4 {
  width: 1rem;
}

footer .h-4 {
  height: 1rem;
}

footer .w-5 {
  width: 1.25rem;
}

footer .h-5 {
  height: 1.25rem;
}
"@

Get-ChildItem -Path "smart-healthcare/css" -Filter "*.css" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -notmatch "footer\.bg-gradient-to-r") {
        $content += "`n`n" + $footerCss
        Set-Content $_.FullName $content
    }
}
