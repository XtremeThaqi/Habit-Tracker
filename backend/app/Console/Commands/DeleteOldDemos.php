<?php

namespace App\Console\Commands;

use App\Services\DemoService;
use Illuminate\Console\Command;

// runs when the server starts, see deploy/start.sh
class DeleteOldDemos extends Command
{
    protected $signature = 'demos:delete';

    protected $description = 'Delete the demos that are over';

    public function handle(DemoService $demoService): void
    {
        $this->info("Old demos deleted: {$demoService->deleteOld()}");
    }
}
