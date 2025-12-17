# PowerShell script to remove all footers from all HTML files in smart-healthcare directory except index.html

# Get all HTML files in smart-healthcare directory except index.html
$files = Get-ChildItem -Path "smart-healthcare" -Filter "*.html" -File | Where-Object { $_.Name -ne "index.html" }

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw

    # Remove any footer section (multiline)
    $newContent = [regex]::Replace($content, '<footer[^>]*>.*?</footer>', '', [System.Text.RegularExpressions.RegexOptions]::Singleline)

    if ($newContent -ne $content) {
        Set-Content -Path $file.FullName -Value $newContent
        Write-Host "Removed footer from $($file.Name)"
    } else {
        Write-Host "No footer found in $($file.Name)"
    }
}
