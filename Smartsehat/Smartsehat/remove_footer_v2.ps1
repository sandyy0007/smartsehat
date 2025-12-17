Get-ChildItem smart-healthcare/*.html | Where-Object { $_.Name -ne 'index.html' } | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $start = $content.IndexOf('<footer class="bg-gradient-to-r')
    if ($start -ge 0) {
        $end = $content.IndexOf('</footer>', $start) + 9
        if ($end -gt $start) {
            $content = $content.Remove($start, $end - $start)
            Set-Content $_.FullName $content
        }
    }
}
