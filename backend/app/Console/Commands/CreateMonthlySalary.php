<?php

namespace App\Console\Commands;

use App\Models\Staff;
use App\Models\StaffSalary;
use App\Models\StaffSalaryRate;
use Illuminate\Console\Command;

class CreateMonthlySalary extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:create-monthly-salary';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $month = date('F', strtotime('-1month'));
        $year = date('Y', strtotime('-1month'));
        $users = Staff::all();
        foreach ($users as $value) {
            $staffid = $value->id;
            $total_hours = monthly_hours_completed($staffid, $month, $year);

            $rate = StaffSalaryRate::where('staff_id', $staffid)->first();
            if (!$rate) {
                continue;
            }

            if ($total_hours > 200) {
                $salary_hours = 200;
                $addon_hours = $total_hours - 200;
                $salary = $salary_hours * $rate->hourly_rate_base;
                $addon  = $addon_hours * $rate->overtime_hourly_rate;
            } else {
                $addon_hours = 0;
                $salary_hours = $total_hours;
                $salary = $total_hours * $rate->hourly_rate_base;
                $addon = 0;
            }

            $var = new StaffSalary();
            $var->staff_id = $staffid;
            $var->year = $year;
            $var->month = $month;
            $var->total_hours_month = $salary_hours;
            $var->hourly_rate_base = $rate->hourly_rate_base;
            $var->overtime_hours = $addon_hours;
            $var->overtime_hourly_rate = $rate->overtime_hourly_rate;
            $var->base_salary = $salary;
            $var->overtime_salary = $addon;
            $var->total_salary = $salary + $addon;
            $var->deductions = 0;
            $var->bonuses = 0;
            $var->net_salary = $salary + $addon;
            $var->save();
        }
    }
}
