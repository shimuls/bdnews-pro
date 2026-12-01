<?php
declare(strict_types=1);

/**
 * Copy to config.local.php on the shared host and fill in the cPanel MySQL account.
 * Local Docker reads environment variables and does not need this file.
 * Turn demo_seed and demo_hint off after the sample newsroom is no longer wanted.
 */
return [
    'db_host' => 'localhost',
    'db_port' => '3306',
    'db_name' => 'cpaneluser_bdnews',
    'db_user' => 'cpaneluser_bdnews',
    'db_pass' => 'CHANGE_ME',
    'jwt_secret' => 'CHANGE_ME_TO_A_LONG_RANDOM_STRING',
    'cors' => '',
    'demo_seed' => true,
    'demo_hint' => false,
    'install_token' => 'CHANGE_ME_ONE_TIME_TOKEN',
    'app_env' => 'production',
];
