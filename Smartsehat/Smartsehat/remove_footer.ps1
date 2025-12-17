# PowerShell script to remove footer from all HTML files in smart-healthcare directory except index.html

$footerPattern = @"
  <footer class="bg-blue-600 text-white text-center p-6">
    <p class="flex items-center justify-center gap-2">
      <i data-feather="copyright"></i> 2025 Apna Doctor. All rights reserved.
    </p>
  </footer>
"@

# Get all HTML files in smart-healthcare directory except index.html
$files = Get-ChildItem -Path "smart-healthcare" -Filter "*.html" -File | Where-Object { $_.Name -ne "index.html" }

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    if ($content -match [regex]::Escape($footerPattern)) {
        $newContent = $content -replace [regex]::Escape($footerPattern), ""
        Set-Content -Path $file.FullName -Value $newContent
        Write-Host "Removed footer from $($file.Name)"
    } else {
        Write-Host "No footer found in $($file.Name)"
    }
}
