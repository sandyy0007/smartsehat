Get-ChildItem smart-healthcare/*.html | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -notmatch 'tailwindcss') {
        $content = $content -replace '<title>(.*?)</title>', "<title>`$1</title>`n    <link href=`"https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css`" rel=`"stylesheet`">"
        Set-Content $_.FullName $content
    }
}
