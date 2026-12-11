<?php

namespace App\Http\Controllers;

use App\Models\Staff;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TaskController extends Controller
{
    public function storeTask(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:5000',
            'project' => 'required|integer',
            'staff' => 'required|integer',
            'type' => 'required',
            'priority' => 'required',
            'status' => 'required',
            'due_date' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }

        // Create a new task using the validated data
        $task = new Task();
        $task->title = $request->title;
        $task->description = $request->description;
        $task->project_id = $request->project;
        $task->staff_id = $request->staff;
        if (isset($request->creater)) {
            $task->createdBy = $request->creater;
        }
        $task->type = $request->type;
        $task->priority = $request->priority;
        $task->status = $request->status;
        $task->due_date = $request->due_date;
        $task->save();

        // Return a response indicating success
        return response()->json([
            'message' => 'Task created successfully',
            'task' => $task,
            'status' => 200
        ], 201);
    }

    public function fetchTasks($type)
    {
        if ($type == 'Progress') {
            $tasks = Task::where('status', '!=', 'Completed')->with('project', 'staff')->get();
        } else {
            $tasks = Task::where('status', 'Completed')->with('project', 'staff')->get();
        }


        return response()->json([
            'tasks' => $tasks,
            'status' => 200
        ], 200);
    }

    public function deleteTask($id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'message' => 'Task not found',
                'status' => 404
            ], 404);
        }

        $task->delete();

        return response()->json([
            'message' => 'Task deleted successfully',
            'status' => 200
        ], 200);
    }

    public function getTaskData($id)
    {
        $task = Task::with('project', 'staff')->find($id);

        if (!$task) {
            return response()->json([
                'message' => 'Task not found',
                'status' => 404
            ], 404);
        }

        return response()->json([
            'task' => $task,
            'status' => 200
        ], 200);
    }

    public function updateTask(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:5000',
            'project' => 'required|integer',
            'staff' => 'required|integer',
            'type' => 'required',
            'priority' => 'required',
            'status' => 'required',
            'due_date' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }

        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'message' => 'Task not found',
                'status' => 404
            ], 404);
        }

        $task->title = $request->title;
        $task->description = $request->description;
        $task->project_id = $request->project;
        $task->staff_id = $request->staff;
        $task->type = $request->type;
        $task->priority = $request->priority;
        $task->status = $request->status;
        $task->due_date = $request->due_date;
        $task->save();

        return response()->json([
            'message' => 'Task updated successfully',
            'task' => $task,
            'status' => 200
        ], 200);
    }

    // Staff can fetch only their new tasks
    public function fetchNewTasks($id, $type)
    {
        if ($type == 'Progress') {
            $tasks = Task::where('staff_id', $id)->where('status', '!=', 'Completed')->orderBy('status', 'ASC')->with('project', 'staff')->get();
        } else {
            $tasks = Task::where('staff_id', $id)->where('status', 'Completed')->orderBy('status', 'ASC')->with('project', 'staff')->get();
        }

        return response()->json([
            'tasks' => $tasks,
            'status' => 200
        ], 200);
    }

    public function updateStaffTask(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required',
            'progress' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }

        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'message' => 'Task not found',
                'status' => 400
            ], 400);
        }

        $task->progress = $request->progress;
        $task->status = $request->status;
        $task->save();

        return response()->json([
            'message' => 'Task status updated successfully',
            'task' => $task,
            'status' => 200
        ], 200);
    }

    public  function fetchStaffCreatedTasks($id)
    {
        $staff = Staff::find($id);
        $tasks = Task::where('createdBy', $staff->name)->with('project', 'staff')->get();

        return response()->json([
            'tasks' => $tasks,
            'status' => 200
        ], 200);
    }
}