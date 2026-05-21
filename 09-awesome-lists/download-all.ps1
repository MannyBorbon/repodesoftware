# Script para descargar todas las awesome lists relevantes a software
# Ejecutar desde: D:\repo de software\09-awesome-lists\

$baseDir = "D:\repo de software\09-awesome-lists\content"

$lists = @(
    # Languages
    @{ url = "https://raw.githubusercontent.com/sorrycc/awesome-javascript/master/README.md"; path = "languages\javascript.md" },
    @{ url = "https://raw.githubusercontent.com/vinta/awesome-python/master/README.md"; path = "languages\python.md" },
    @{ url = "https://raw.githubusercontent.com/rust-unofficial/awesome-rust/main/README.md"; path = "languages\rust.md" },
    @{ url = "https://raw.githubusercontent.com/avelino/awesome-go/main/README.md"; path = "languages\go.md" },
    @{ url = "https://raw.githubusercontent.com/akullpp/awesome-java/master/README.md"; path = "languages\java.md" },
    @{ url = "https://raw.githubusercontent.com/KotlinBy/awesome-kotlin/master/README.md"; path = "languages\kotlin.md" },
    @{ url = "https://raw.githubusercontent.com/matteocrippa/awesome-swift/master/README.md"; path = "languages\swift.md" },
    @{ url = "https://raw.githubusercontent.com/ziadoz/awesome-php/master/README.md"; path = "languages\php.md" },
    @{ url = "https://raw.githubusercontent.com/markets/awesome-ruby/master/README.md"; path = "languages\ruby.md" },
    @{ url = "https://raw.githubusercontent.com/fffaraz/awesome-cpp/master/README.md"; path = "languages\cpp.md" },
    @{ url = "https://raw.githubusercontent.com/lauris/awesome-scala/master/README.md"; path = "languages\scala.md" },
    @{ url = "https://raw.githubusercontent.com/yissachar/awesome-dart/master/README.md"; path = "languages\dart.md" },
    @{ url = "https://raw.githubusercontent.com/qinwf/awesome-R/master/README.md"; path = "languages\r.md" },

    # Frontend
    @{ url = "https://raw.githubusercontent.com/enaqx/awesome-react/master/README.md"; path = "frontend\react.md" },
    @{ url = "https://raw.githubusercontent.com/vuejs/awesome-vue/master/README.md"; path = "frontend\vue.md" },
    @{ url = "https://raw.githubusercontent.com/PatrickJS/awesome-angular/master/README.md"; path = "frontend\angular.md" },
    @{ url = "https://raw.githubusercontent.com/TheComputerM/awesome-svelte/master/README.md"; path = "frontend\svelte.md" },
    @{ url = "https://raw.githubusercontent.com/unicodeveloper/awesome-nextjs/master/README.md"; path = "frontend\nextjs.md" },
    @{ url = "https://raw.githubusercontent.com/aniftyco/awesome-tailwindcss/master/readme.md"; path = "frontend\tailwindcss.md" },
    @{ url = "https://raw.githubusercontent.com/awesome-css-group/awesome-css/master/README.md"; path = "frontend\css.md" },
    @{ url = "https://raw.githubusercontent.com/diegocard/awesome-html5/master/README.md"; path = "frontend\html5.md" },
    @{ url = "https://raw.githubusercontent.com/web-padawan/awesome-web-components/master/README.md"; path = "frontend\web-components.md" },
    @{ url = "https://raw.githubusercontent.com/brunopulis/awesome-a11y/master/README.md"; path = "frontend\accessibility.md" },
    @{ url = "https://raw.githubusercontent.com/wbkd/awesome-d3/master/README.md"; path = "frontend\d3.md" },
    @{ url = "https://raw.githubusercontent.com/lauthieb/awesome-storybook/master/README.md"; path = "frontend\storybook.md" },

    # Backend
    @{ url = "https://raw.githubusercontent.com/sindresorhus/awesome-nodejs/main/readme.md"; path = "backend\nodejs.md" },
    @{ url = "https://raw.githubusercontent.com/mjhea0/awesome-flask/master/README.md"; path = "backend\flask.md" },
    @{ url = "https://raw.githubusercontent.com/mjhea0/awesome-fastapi/master/README.md"; path = "backend\fastapi.md" },
    @{ url = "https://raw.githubusercontent.com/chiraggude/awesome-laravel/master/README.md"; path = "backend\laravel.md" },
    @{ url = "https://raw.githubusercontent.com/gramantin/awesome-rails/master/README.md"; path = "backend\rails.md" },
    @{ url = "https://raw.githubusercontent.com/gofiber/awesome-fiber/master/README.md"; path = "backend\fiber-go.md" },
    @{ url = "https://raw.githubusercontent.com/vapor-community/awesome-vapor/master/README.md"; path = "backend\vapor-swift.md" },
    @{ url = "https://raw.githubusercontent.com/pmuens/awesome-serverless/master/README.md"; path = "backend\serverless.md" },
    @{ url = "https://raw.githubusercontent.com/kdeldycke/awesome-iam/main/readme.md"; path = "backend\iam-auth.md" },

    # Databases
    @{ url = "https://raw.githubusercontent.com/dhamaniasad/awesome-postgres/master/README.md"; path = "databases\postgresql.md" },
    @{ url = "https://raw.githubusercontent.com/ramnes/awesome-mongodb/master/README.md"; path = "databases\mongodb.md" },
    @{ url = "https://raw.githubusercontent.com/shlomi-noach/awesome-mysql/main/README.md"; path = "databases\mysql.md" },
    @{ url = "https://raw.githubusercontent.com/Anant/awesome-cassandra/master/README.md"; path = "databases\cassandra.md" },
    @{ url = "https://raw.githubusercontent.com/lyqht/awesome-supabase/main/README.md"; path = "databases\supabase.md" },
    @{ url = "https://raw.githubusercontent.com/erictleung/awesome-nosql-guides/master/README.md"; path = "databases\nosql-guides.md" },
    @{ url = "https://raw.githubusercontent.com/mgramin/awesome-db-tools/master/README.md"; path = "databases\db-tools.md" },

    # CS & AI
    @{ url = "https://raw.githubusercontent.com/josephmisiti/awesome-machine-learning/master/README.md"; path = "cs-ai\machine-learning.md" },
    @{ url = "https://raw.githubusercontent.com/ChristosChristofidis/awesome-deep-learning/master/README.md"; path = "cs-ai\deep-learning.md" },
    @{ url = "https://raw.githubusercontent.com/jbhuang0604/awesome-computer-vision/master/README.md"; path = "cs-ai\computer-vision.md" },
    @{ url = "https://raw.githubusercontent.com/academic/awesome-datascience/master/README.md"; path = "cs-ai\data-science.md" },
    @{ url = "https://raw.githubusercontent.com/tayllan/awesome-algorithms/master/README.md"; path = "cs-ai\algorithms.md" },
    @{ url = "https://raw.githubusercontent.com/edobashira/speech-language-processing/master/README.md"; path = "cs-ai\nlp.md" },
    @{ url = "https://raw.githubusercontent.com/desireevl/awesome-quantum-computing/master/README.md"; path = "cs-ai\quantum-computing.md" },
    @{ url = "https://raw.githubusercontent.com/steven2358/awesome-generative-ai/master/README.md"; path = "cs-ai\generative-ai.md" },
    @{ url = "https://raw.githubusercontent.com/ossu/computer-science/master/README.md"; path = "cs-ai\ossu-cs-curriculum.md" },
    @{ url = "https://raw.githubusercontent.com/prakhar1989/awesome-courses/master/README.md"; path = "cs-ai\university-courses.md" },
    @{ url = "https://raw.githubusercontent.com/owainlewis/awesome-artificial-intelligence/master/README.md"; path = "cs-ai\artificial-intelligence.md" },
    @{ url = "https://raw.githubusercontent.com/lnishan/awesome-competitive-programming/master/README.md"; path = "cs-ai\competitive-programming.md" },

    # Security
    @{ url = "https://raw.githubusercontent.com/sbilly/awesome-security/master/README.md"; path = "security\security.md" },
    @{ url = "https://raw.githubusercontent.com/paragonie/awesome-appsec/master/README.md"; path = "security\appsec.md" },
    @{ url = "https://raw.githubusercontent.com/qazbnm456/awesome-web-security/master/README.md"; path = "security\web-security.md" },
    @{ url = "https://raw.githubusercontent.com/carpedm20/awesome-hacking/master/README.md"; path = "security\hacking.md" },
    @{ url = "https://raw.githubusercontent.com/rshipp/awesome-malware-analysis/master/README.md"; path = "security\malware-analysis.md" },
    @{ url = "https://raw.githubusercontent.com/fabacab/awesome-cybersecurity-blueteam/master/README.md"; path = "security\blueteam.md" },
    @{ url = "https://raw.githubusercontent.com/TaptuIT/awesome-devsecops/master/README.md"; path = "security\devsecops.md" },
    @{ url = "https://raw.githubusercontent.com/sobolevn/awesome-cryptography/master/README.md"; path = "security\cryptography.md" },
    @{ url = "https://raw.githubusercontent.com/apsdehal/awesome-ctf/master/README.md"; path = "security\ctf.md" },
    @{ url = "https://raw.githubusercontent.com/meirwah/awesome-incident-response/master/README.md"; path = "security\incident-response.md" },

    # DevOps
    @{ url = "https://raw.githubusercontent.com/veggiemonk/awesome-docker/master/README.md"; path = "devops\docker.md" },
    @{ url = "https://raw.githubusercontent.com/ramitsurana/awesome-kubernetes/master/README.md"; path = "devops\kubernetes.md" },
    @{ url = "https://raw.githubusercontent.com/shuaibiyy/awesome-terraform/master/README.md"; path = "devops\terraform.md" },
    @{ url = "https://raw.githubusercontent.com/sdras/awesome-actions/master/README.md"; path = "devops\github-actions.md" },
    @{ url = "https://raw.githubusercontent.com/alebcay/awesome-shell/master/README.md"; path = "devops\shell.md" },
    @{ url = "https://raw.githubusercontent.com/ansible-community/awesome-ansible/master/README.md"; path = "devops\ansible.md" },
    @{ url = "https://raw.githubusercontent.com/dastergon/awesome-sre/master/README.md"; path = "devops\sre.md" },
    @{ url = "https://raw.githubusercontent.com/roaldnefs/awesome-prometheus/master/README.md"; path = "devops\prometheus.md" },
    @{ url = "https://raw.githubusercontent.com/cicdops/awesome-ciandcd/master/README.md"; path = "devops\cicd.md" },
    @{ url = "https://raw.githubusercontent.com/janikvonrotz/awesome-powershell/master/README.md"; path = "devops\powershell.md" },
    @{ url = "https://raw.githubusercontent.com/unixorn/awesome-zsh-plugins/master/README.md"; path = "devops\zsh.md" },

    # Design
    @{ url = "https://raw.githubusercontent.com/nicolesaidy/awesome-web-design/master/README.md"; path = "design\web-design.md" },
    @{ url = "https://raw.githubusercontent.com/klaufel/awesome-design-systems/master/README.md"; path = "design\design-systems.md" },
    @{ url = "https://raw.githubusercontent.com/terkelg/awesome-creative-coding/master/README.md"; path = "design\creative-coding.md" },
    @{ url = "https://raw.githubusercontent.com/brabadu/awesome-fonts/master/README.md"; path = "design\fonts.md" },
    @{ url = "https://raw.githubusercontent.com/notlmn/awesome-icons/master/README.md"; path = "design\icons.md" },
    @{ url = "https://raw.githubusercontent.com/robinstickel/awesome-design-principles/master/README.md"; path = "design\design-principles.md" },
    @{ url = "https://raw.githubusercontent.com/ttt30ga/awesome-product-design/master/README.md"; path = "design\product-design.md" },

    # Testing
    @{ url = "https://raw.githubusercontent.com/TheJambo/awesome-testing/master/README.md"; path = "testing\testing.md" },
    @{ url = "https://raw.githubusercontent.com/mxschmitt/awesome-playwright/master/README.md"; path = "testing\playwright.md" },
    @{ url = "https://raw.githubusercontent.com/christian-bromann/awesome-selenium/master/README.md"; path = "testing\selenium.md" },
    @{ url = "https://raw.githubusercontent.com/grafana/awesome-k6/master/README.md"; path = "testing\k6.md" },
    @{ url = "https://raw.githubusercontent.com/aliesbelik/awesome-jmeter/master/README.md"; path = "testing\jmeter.md" },
    @{ url = "https://raw.githubusercontent.com/mojoaxel/awesome-regression-testing/master/README.md"; path = "testing\visual-regression.md" }
)

$success = 0
$failed = 0
$errors = @()

foreach ($item in $lists) {
    $fullPath = Join-Path $baseDir $item.path
    $dir = Split-Path $fullPath -Parent

    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }

    try {
        Write-Host "Downloading: $($item.path)..." -NoNewline
        $response = Invoke-WebRequest -Uri $item.url -UseBasicParsing -TimeoutSec 30 -ErrorAction Stop
        $content = $response.Content

        # Agregar header con fuente y fecha
        $header = "<!-- Source: $($item.url) | Downloaded: $(Get-Date -Format 'yyyy-MM-dd') -->`n`n"
        Set-Content -Path $fullPath -Value ($header + $content) -Encoding UTF8
        Write-Host " OK ($([math]::Round($content.Length/1024, 1)) KB)" -ForegroundColor Green
        $success++
    }
    catch {
        Write-Host " FAILED: $($_.Exception.Message)" -ForegroundColor Red
        $failed++
        $errors += "$($item.path): $($_.Exception.Message)"
    }

    Start-Sleep -Milliseconds 300  # rate limiting
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Download complete!" -ForegroundColor Cyan
Write-Host "  SUCCESS: $success files" -ForegroundColor Green
Write-Host "  FAILED:  $failed files" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Green" })

if ($errors.Count -gt 0) {
    Write-Host "`nFailed downloads:" -ForegroundColor Red
    $errors | ForEach-Object { Write-Host "  - $_" -ForegroundColor Yellow }
}

Write-Host "`nContent saved to: $baseDir" -ForegroundColor Cyan
