# PowerShell script to add footer to all HTML files in smart-healthcare directory

$footer = @"
  <footer class="bg-blue-600 text-white text-center p-6">
    <p class="flex items-center justify-center gap-2">
      <i data-feather="copyright"></i> 2025 Apna Doctor. All rights reserved.
    </p>
  </footer>
"@

$oldFooter = @"
  <footer class="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
    <div class="max-w-6xl mx-auto px-4 py-12">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
        <!-- Company Info -->
        <div class="space-y-4">
          <h3 class="text-xl font-bold flex items-center gap-2">
            <i data-feather="heart" class="text-red-400"></i>
            Apna Doctor
          </h3>
          <p class="text-blue-100 text-sm">
            Your trusted healthcare companion providing AI-powered symptom checking and doctor consultations.
          </p>
          <div class="flex space-x-4">
            <a href="#" class="text-blue-200 hover:text-white transition-colors">
              <i data-feather="facebook" class="w-5 h-5"></i>
            </a>
            <a href="#" class="text-blue-200 hover:text-white transition-colors">
              <i data-feather="twitter" class="w-5 h-5"></i>
            </a>
            <a href="#" class="text-blue-200 hover:text-white transition-colors">
              <i data-feather="linkedin" class="w-5 h-5"></i>
            </a>
            <a href="#" class="text-blue-200 hover:text-white transition-colors">
              <i data-feather="instagram" class="w-5 h-5"></i>
            </a>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="space-y-4">
          <h4 class="text-lg font-semibold">Quick Links</h4>
          <ul class="space-y-2 text-sm">
            <li><a href="index.html" class="text-blue-200 hover:text-white transition-colors">Home</a></li>
            <li><a href="symptoms.html" class="text-blue-200 hover:text-white transition-colors">Symptom Checker</a></li>
            <li><a href="hospitals.html" class="text-blue-200 hover:text-white transition-colors">Find Hospitals</a></li>
            <li><a href="contact.html" class="text-blue-200 hover:text-white transition-colors">Contact Us</a></li>
          </ul>
        </div>

        <!-- Services -->
        <div class="space-y-4">
          <h4 class="text-lg font-semibold">Services</h4>
          <ul class="space-y-2 text-sm">
            <li class="flex items-center gap-2">
              <i data-feather="stethoscope" class="w-4 h-4 text-blue-300"></i>
              <span>AI Diagnosis</span>
            </li>
            <li class="flex items-center gap-2">
              <i data-feather="video" class="w-4 h-4 text-blue-300"></i>
              <span>Video Consultation</span>
            </li>
            <li class="flex items-center gap-2">
              <i data-feather="phone" class="w-4 h-4 text-blue-300"></i>
              <span>Emergency Call</span>
            </li>
            <li class="flex items-center gap-2">
              <i data-feather="file-text" class="w-4 h-4 text-blue-300"></i>
              <span>Report Upload</span>
            </li>
          </ul>
        </div>

        <!-- Contact Info -->
        <div class="space-y-4">
          <h4 class="text-lg font-semibold">Contact Info</h4>
          <div class="space-y-2 text-sm">
            <div class="flex items-center gap-2">
              <i data-feather="phone" class="w-4 h-4 text-blue-300"></i>
              <span>(123) 456-78-90</span>
            </div>
            <div class="flex items-center gap-2">
              <i data-feather="mail" class="w-4 h-4 text-blue-300"></i>
              <span>SmartSehat@example.com</span>
            </div>
            <div class="flex items-center gap-2">
              <i data-feather="map-pin" class="w-4 h-4 text-blue-300"></i>
              <span>Healthcare City, India</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="border-t border-blue-500 mt-8 pt-6">
        <div class="flex flex-col md:flex-row justify-between items-center">
          <p class="text-blue-200 text-sm flex items-center gap-2">
            <i data-feather="copyright"></i>
            2025 Apna Doctor. All rights reserved.
          </p>
          <div class="flex space-x-6 mt-4 md:mt-0 text-sm">
            <a href="#" class="text-blue-200 hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" class="text-blue-200 hover:text-white transition-colors">Terms of Service</a>
            <a href="#" class="text-blue-200 hover:text-white transition-colors">Disclaimer</a>
          </div>
        </div>
      </div>
    </div>
  </footer>
"@

# Get all HTML files in smart-healthcare directory
$files = Get-ChildItem -Path "smart-healthcare" -Filter "*.html" -File

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    if ($content -match [regex]::Escape($oldFooter)) {
        $newContent = $content -replace [regex]::Escape($oldFooter), $footer
        Set-Content -Path $file.FullName -Value $newContent
        Write-Host "Updated footer in $($file.Name)"
    } elseif ($content -notmatch '<footer') {
        # If no footer, add it before </body>
        $newContent = $content -replace '</body>', "$footer`n</body>"
        Set-Content -Path $file.FullName -Value $newContent
        Write-Host "Added footer to $($file.Name)"
    } else {
        Write-Host "Footer already correct in $($file.Name)"
    }
}
