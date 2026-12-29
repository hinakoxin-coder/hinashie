param(
 [Parameter(Mandatory=$true)][ValidateSet('TikTok','InstagramImage','InstagramStory','InstagramLive')][string]$Kind,
 [Parameter(Mandatory=$true)][string]$Url
)
$ErrorActionPreference = 'Stop'
try {
  $u = [uri]$Url
  if ($u.Scheme -ne 'https' -or $u.UserInfo -or -not $u.IsDefaultPort) { throw 'Use a valid HTTPS URL.' }
  $hostName = $u.DnsSafeHost.ToLowerInvariant()
  $p = $u.AbsolutePath
  $tik = $hostName -in @('www.tiktok.com','tiktok.com','vm.tiktok.com','vt.tiktok.com','m.tiktok.com')
  $ig = $hostName -in @('instagram.com','www.instagram.com','m.instagram.com')
  $cdn = $hostName -eq 'cdninstagram.com' -or $hostName.EndsWith('.cdninstagram.com') -or $hostName -eq 'fbcdn.net' -or $hostName.EndsWith('.fbcdn.net')
  $direct = $Kind -in @('InstagramImage','InstagramStory') -and $cdn -and $p -match '\.(jpg|jpeg|png|webp|avif)$'
  $engine = ($Kind -eq 'TikTok' -and $tik -and ($p -match '^/@[^/]+/(video|photo)/\d+' -or $p -match '^/t/[\w-]+/?$' -or ($hostName -in @('vm.tiktok.com','vt.tiktok.com') -and $p -match '^/[\w-]+/?$'))) -or
    ($Kind -eq 'InstagramStory' -and $ig -and $p -match '^/stories/[^/]+/\d+/?$') -or
    ($Kind -eq 'InstagramLive' -and $ig -and ($p -match '^/[^/]+/live/?$' -or $p -match '^/live/[^/]+/?$'))
  if (-not ($direct -or $engine)) { throw 'Unsupported URL for this media type. Instagram image post URLs need an authorized direct image link.' }
  Write-Host 'Save only media you own or have permission to download. No login or access-control bypass is supported.'
  if ((Read-Host 'Confirm you have permission (yes/no)') -ne 'yes') { exit 0 }
  $folder = Join-Path $env:USERPROFILE 'Downloads'
  if (-not (Test-Path $folder -PathType Container)) { throw 'Downloads folder was not found.' }
  if ($direct) {
    $tmp = Join-Path $folder ('handbook-'+[guid]::NewGuid().ToString()+'.tmp')
    try {
      $r = Invoke-WebRequest -Uri $u.AbsoluteUri -UseBasicParsing -MaximumRedirection 0 -OutFile $tmp -PassThru -TimeoutSec 60
      $mime = ([string]$r.Headers['Content-Type']).Split(';')[0].Trim().ToLowerInvariant()
      $ext = @{ 'image/jpeg'='jpg'; 'image/png'='png'; 'image/webp'='webp'; 'image/avif'='avif' }[$mime]
      if (-not $ext) { throw 'The response was not a supported image.' }
      $dest = Join-Path $folder ('Instagram-'+[guid]::NewGuid().ToString('N')+'.'+$ext)
      Move-Item -LiteralPath $tmp -Destination $dest
      Write-Host "Saved: $dest"
    } finally { if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force } }
  } else {
    # Reuses the user's existing Download-TikTok.ps1 yt-dlp invocation.
    # No cookies, authentication, proxy, or access-control workarounds.
    & py -m yt_dlp --no-playlist --windows-filenames --merge-output-format mp4 --retries 2 -P $folder -o '%(uploader_id)s_%(id)s.%(ext)s' -- $u.AbsoluteUri
    if ($LASTEXITCODE -ne 0) { throw 'Download failed. Check the public availability, download permission and current yt-dlp support.' }
    Write-Host "Completed. Check $folder"
  }
} catch { Write-Error -ErrorAction Continue $_; exit 1 }
