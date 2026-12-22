<?php

use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| Feature tests run against the Laravel TestCase. The site has no database,
| so no test needs RefreshDatabase.
|
*/

pest()->extend(TestCase::class)->in('Feature');
