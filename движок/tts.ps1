# Озвучка сцен голосом Microsoft Pavel (встроен в Windows). Запуск: powershell -File tts.ps1
$root = Split-Path $PSScriptRoot -Parent
$outDir = Join-Path $root 'озвучка'
$scenes = Get-Content (Join-Path $PSScriptRoot 'scenes.json') -Raw -Encoding UTF8 | ConvertFrom-Json

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }

$syn = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$syn.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -like '*Pavel*' } | Select-Object -First 1
$syn.Options.SpeakingRate = 1.05
$syn.Options.AudioPitch = 0.9

foreach ($s in $scenes) {
  $stream = Wait-Op ($syn.SynthesizeTextToStreamAsync($s.text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $rd = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  $n = Wait-Op ($rd.LoadAsync([uint32]$stream.Size)) ([uint32])
  $bytes = New-Object byte[] $n; $rd.ReadBytes($bytes)
  $f = Join-Path $outDir ('s{0:D2}.wav' -f $s.id)
  [IO.File]::WriteAllBytes($f, $bytes)
  Write-Output ('s{0:D2} {1} bytes' -f $s.id, $n)
}
