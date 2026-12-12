<?php

namespace App\Http\Controllers;

use App\Models\Staff;
use App\Models\UserData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserDataController extends Controller
{
    // All members list (server side pagination + search, table has 50k+ rows)
    public function index(Request $request)
    {
        $staffId = (int) optional($request->user())->id;
        $perPage = min(max((int) $request->query('per_page', 10), 1), 100);
        $search = trim((string) $request->query('search', ''));

        $query = UserData::query();

        // Hide members already added by the currently logged-in staff
        if ($staffId) {
            $query->where(function ($q) use ($staffId) {
                $q->whereNull('added_by')
                    ->orWhereRaw('NOT JSON_CONTAINS(added_by, ?)', [json_encode($staffId)]);
            });
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('state', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('country', 'like', "%{$search}%")
                    ->orWhere('Company_name', 'like', "%{$search}%");
            });
        }

        // Fresh (unlisted) members first, members listed by other staff at the bottom
        $members = $query
            ->orderByRaw("CASE WHEN added_by IS NULL OR added_by = '' OR added_by = '[]' OR JSON_LENGTH(added_by) = 0 THEN 0 ELSE 1 END ASC")
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'status' => 200,
            'data' => $members->items(),
            'total' => $members->total(),
            'page' => $members->currentPage(),
            'per_page' => $members->perPage(),
        ]);
    }

    // Only members added by the currently logged-in staff
    public function myMembers(Request $request)
    {
        $staffId = (int) optional($request->user())->id;

        if (!$staffId) {
            return response()->json(['status' => 401, 'message' => 'Unauthenticated'], 401);
        }

        $perPage = min(max((int) $request->query('per_page', 10), 1), 100);
        $search = trim((string) $request->query('search', ''));

        $query = UserData::whereJsonContains('added_by', $staffId);

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('state', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('country', 'like', "%{$search}%")
                    ->orWhere('Company_name', 'like', "%{$search}%");
            });
        }

        $members = $query->orderByDesc('id')->paginate($perPage);

        return response()->json([
            'status' => 200,
            'data' => $members->items(),
            'total' => $members->total(),
            'page' => $members->currentPage(),
            'per_page' => $members->perPage(),
        ]);
    }

    // Single member full details
    public function show(Request $request, $id)
    {
        $member = UserData::find($id);

        if (!$member) {
            return response()->json([
                'status' => 404,
                'message' => 'Member not found',
            ], 404);
        }

        $staffId = (int) optional($request->user())->id;
        $addedBy = array_map('intval', $member->added_by ?? []);
        $otherIds = array_values(array_filter($addedBy, fn ($sid) => $sid !== $staffId));

        $addedByOthers = [];
        if (!empty($otherIds)) {
            $addedByOthers = Staff::whereIn('id', $otherIds)
                ->get(['id', 'userid', 'name', 'department'])
                ->map(fn ($s) => [
                    'id' => $s->id,
                    'userid' => $s->userid,
                    'name' => $s->name,
                    'department' => $s->department,
                ])
                ->values();
        }

        return response()->json([
            'status' => 200,
            'data' => $member,
            'added_count' => count($addedBy),
            'is_added' => in_array($staffId, $addedBy, true),
            'added_by_others' => $addedByOthers,
        ]);
    }

    // Logged in staff adds this member (only once per staff)
    public function addMember(Request $request, $id)
    {
        $staffId = (int) optional($request->user())->id;

        if (!$staffId) {
            return response()->json(['status' => 401, 'message' => 'Unauthenticated'], 401);
        }

        $result = DB::transaction(function () use ($id, $staffId) {
            $member = UserData::lockForUpdate()->find($id);

            if (!$member) {
                return ['code' => 404, 'message' => 'Member not found'];
            }

            $addedBy = array_map('intval', $member->added_by ?? []);

            if (in_array($staffId, $addedBy, true)) {
                return [
                    'code' => 409,
                    'message' => 'You have already added this member',
                    'count' => count($addedBy),
                ];
            }

            $addedBy[] = $staffId;
            $member->added_by = $addedBy;
            $member->save();

            return ['code' => 200, 'message' => 'Member added successfully', 'count' => count($addedBy)];
        });

        return response()->json([
            'status' => $result['code'],
            'message' => $result['message'],
            'added_count' => $result['count'] ?? 0,
            'is_added' => in_array($result['code'], [200, 409]),
        ], $result['code']);
    }

    // Delete a member from user_datas
    public function destroy($id)
    {
        $member = UserData::find($id);

        if (!$member) {
            return response()->json([
                'status' => 404,
                'message' => 'Member not found',
            ], 404);
        }

        $member->delete();

        return response()->json([
            'status' => 200,
            'message' => 'Member deleted successfully',
        ]);
    }
}
