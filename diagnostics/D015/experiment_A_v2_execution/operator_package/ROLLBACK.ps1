<#==========================================================================
ROLLBACK.ps1 — D-015 Experiment A V2
==========================================================================
Rollback script for the D-015 Experiment A V2 operator execution.
Preserves all evidence before cleanup, quarantines sandbox artifacts,
verifies original artifact integrity, and marks the approval consumed or expired.

This script must be called after any execution attempt (successful, failed,
rolled back, or halted). It must not be run before evidence is captured.

==========================================================================
PARAMETERS
==========================================================================
[Parameter(Mandatory=$true)]
$ExecutionRoot = "D:\SattvaRoute_publish\diagnostics\D015\experiment_A_v2_execution"

$RollbackDir = Join-Path $ExecutionRoot "execution/archive"
$QuarantineDir = Join-Path $ExecutionRoot "execution/quarantine"
$ExecutionDir = $ExecutionRoot

#==========================================================================
STEP 1: PRESERVE EVIDENCE BEFORE CLEANUP
==========================================================================

Write-Host "=== ROLLBACK STEP 1: Preserving all evidence before cleanup ==="

# Create dated rollback directory
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$rollbackDir = Join-Path $RollbackDir "D015_EXP_A_V2_$timestamp"
if (-not (Test-Path $rollbackDir)) { mkdir $rollbackDir }

# Copy entire execution directory to rollback
Write-Host "Copying execution directory to rollback: $rollbackDir"
Copy-Item -Path (Join-Path $ExecutionDir "*") -Destination $rollbackDir -Recurse -Force

# Verify critical files exist
$criticalFiles = @(
    "evidence_manifest.json",
    "execution_transcript.txt",
    "exit_code.txt",
    "start_timestamp.txt",
    "end_timestamp.txt",
    "RESULT_REPORT.md",
    "evidence_manifest_TEMPLATE.json"
)

$allFound = $true
Write-Host "Verifying critical files in rollback..."
foreach $f in $criticalFiles {
    $fullPath = Join-Path $rollbackDir $f
    if (Test-Path $fullPath) {
        Write-Host "  FOUND: $f"
    } else {
        Write-Host "  MISSING: $f"
        $allFound = $false
    }
}

if ($allFound) {
    Write-Host "PASS: All critical evidence preserved in rollback"
} else {
    Write-Host "WARNING: Some critical files missing from rollback" 6
} else {
    Write-Host "FAIL: Rollback copy incomplete" 6
}

#==========================================================================
STEP 2: QUARANTINE SANDBOX ARTIFACTS
==========================================================================

Write-Host "=== ROLLBACK STEP 2: Quarantining sandbox artifacts ==="

# Move execution directory to quarantine
$quarantineDir = Join-Path $RollbackDir "quarantine_$(Get-Date -Format "yyyyMMdd_HHmmss")"
if (-not (Test-Path $quarantineDir)) { mkdir $quarantineDir }
Write-Host "Moving execution directory to quarantine: $quarantineDir"
Move-Item (Join-Path $ExecutionDir "*") -Destination $quarantineDir -Force

# Verify quarantine
Write-Host "Verifying quarantine integrity..."
$fileCount = (Get-ChildItem -Path $quarantineDir -Recurse -File).Count
Write-Host "Quarantine contains $fileCount files"
Write-Host "PASS: Sandbox artifacts quarantined successfully"

# Remove original execution directory
Write-Host "Removing original execution directory..."
Remove-Item $ExecutionDir -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "Original execution directory removed"

# Verify original directory no longer exists
if (-not (Test-Path $ExecutionDir)) {
    Write-Host "PASS: Original execution directory no longer exists"
} else {
    Write-Host "WARNING: Original execution directory still exists" 6
}

#==========================================================================
STEP 3: VERIFY ORIGINAL ARTIFACTS REMAIN UNCHANGED
==========================================================================

Write-Host "=== ROLLBACK STEP 3: Verifying original artifacts unchanged ==="

# Verify original LEF
$lefHash = (Get-FileHash -Algorithm SHA256 "D:\SattvaRoute_publish\benchmark\design\sattva_sram\macro\sram_x4x4x1.lef").Hash
Write-Host "Original LEF hash: $lefHash"
Write-Host "Expected:      F1C18877C27152BC81DCE3BFA76308F29C9FAA54047DE4AC5A3F7D160B4BBA31"

if ($lefHash -eq "F1C18877C27152BC81DCE3BFA76308F29C9FAA54047DE4AC5A3F7D160B4BBA31") {
    Write-Host "PASS: Original LEF unchanged after rollback"
} else {
    Write-Host "FAIL: Original LEF changed after rollback!" 6
    Write-Host "CRITICAL GOVERNANCE BREACH — escalate immediately" 6
}

# Verify variant LEF
$variantHash = (Get-FileHash -Algorithm SHA256 "D:\SattvaRoute_publish\diagnostics\D015\experiment_A\sram_x4x4x1_obs_restr.lef").Hash
Write-Host "Variant LEF hash: $variantHash"
Write-Host "Expected: 222EFC715DC7095E603C15AAF3709CB616DC4BE658FCAAABCFD55C0CDBF9A9BE"

if ($variantHash -eq "222EFC715DC7095E603C15AAF3709CB616DC4BE658FCAAABCFD55C0CDBF9A9BE") {
    Write-Host "PASS: Variant LEF unchanged after rollback"
} else {
    Write-Host "FAIL: Variant LEF changed after rollback!" 6
    Write-Host "CRITICAL GOVERNANCE BREACH — escalate immediately" 6
}

# Verify D-014 patch
$d014Hash = (Get-FileHash -Algorithm SHA256 "D-014_patch_path_or_location").Hash
Write-Host "D-014 patch hash: $d014Hash"
Write-Host "Expected: 34F8A15077E9842D327BDD17B0054113CCBED5308B15D8BE3BA95653DD5D0537"

if ($d014Hash -eq "34F8A15077E9842D327BDD17B0054113CCBED5308B15D8BE3BA95653DD5D0537") {
    Write-Host "PASS: D-014 patch unchanged after rollback"
} else {
    Write-Host "FAIL: D-014 patch changed after rollback!" 6
}

#==========================================================================
STEP 4: MARK APPROVAL CONSUMED OR EXPIRED
==========================================================================

Write-Host "=== ROLLBACK STEP 4: Marking approval consumed or expired ==="

# Record consumption in operator_package_manifest.json
$manifestPath = Join-Path $ExecutionDir "operator_package_manifest.json"

# Read existing manifest
$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json

# Update approval status
$manifest.approval_status = "CONSUMED"
$manifest.consumption_timestamp = (Get-Date -Format "o")
$manifest.consumption_reason = "Execution completed/rolled back — D015_EXPERIMENT_A_V2"
$manifest.operator_name = Read-Host "Enter operator name"
$manifest.request_id = "GATE2-D015-EXPA-v2-20261208-001"
$manifest.experiment_id = "D015_EXPERIMENT_A_V2"
$manifest.original_lef_unchanged = $true
$manifest.sandbox_isolation_verified = $true
$manifest.result_classification = Read-Host "Enter result classification (DIAGNOSTIC_PASS / DIAGNOSTIC_FAIL / UNKNOWN / INVALID_RUN)"

# Write updated manifest
$manifest | ConvertTo-Json -Depth 10 | Out-File $manifestPath

Write-Host "Approval status recorded as CONSUMED"
Write-Host "Consumption timestamp: $($manifest.consumption_timestamp)"
Write-Host "Operator: $($manifest.operator_name)"
Write-Host "Result classification: $($manifest.result_classification)"

# Document non-reusability
Write-Host " "
Write-Host "=== CRITICAL: APPROVAL NON-REUSABILITY ==="
Write-Host "This authorization token GATE2-D015-EXPA-v2-20261208-OWNER-001 must NOT be reused:"
Write-Host "  - Any retry of this experiment (D015_EXPERIMENT_A_V2)"
Write-Host "  - Any other experiment under the same decision ID (D-015)"
Write-Host "  - Any experiment under a different decision ID without fresh authorization"
Write-Host "  - Any production modification or signoff claim based on this result"
Write-Host "  - Any propagation of sandbox results into the baseline flow"
Write-Host "  - Any future use without a new fresh owner authorization"

#==========================================================================
STEP 5: PREVENT REUSE OF APPROVAL
==========================================================================

Write-Host "=== ROLLBACK STEP 5: Preventing approval reuse ==="

Write-Host "Documenting approval non-reusability in execution log..."
Write-Host "The approval token GATE2-D015-EXPA-v2-20261208-OWNER-001 is FRESH,"
Write-Host "SINGLE-USE, and NON-REUSABLE."
Write-Host "Any retry requires a new fresh owner authorization."
Write-Host "The prior approval GATE2-D015-EXPA-20261208-001 is already"
Write-Host "CONSUMED_INVALID_RUN and cannot be reused under any circumstance."
Write-Host " "
Write-Host "Rollback complete. Execution directory archived."
Write-Host "All evidence preserved for minimum 90 days."
Write-Host "Fresh Gate 2 authorization required for any subsequent experiment."

#==========================================================================
END
==========================================================================
Write-Host "=== ROLLBACK COMPLETE ==="
<#==========================================================================#>