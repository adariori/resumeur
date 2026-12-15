<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
| Les tests de tests/Feature utilisent l'application Laravel complète
| et une base SQLite en mémoire recréée pour chaque test.
*/

uses(TestCase::class, RefreshDatabase::class)->in('Feature');
