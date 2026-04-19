<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAdminUserRequest;
use App\Http\Requests\Admin\UpdateAdminUserRequest;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class UserController extends Controller
{
    public function index(): Response
    {
        $this->ensureAdmin();

        $query = User::query()->latest('created_at');

        $search = request()->string('search')->toString();
        if (filled($search)) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $role = request()->string('role')->toString();
        if (filled($role)) {
            $query->where('role', $role);
        }

        return Inertia::render('admin/users/index', [
            'users' => $query->paginate(15)->withQueryString(),
            'filters' => [
                'search' => $search,
                'role' => $role,
            ],
        ]);
    }

    public function create(): Response
    {
        $this->ensureAdmin();

        return Inertia::render('admin/users/create');
    }

    public function store(StoreAdminUserRequest $request)
    {
        $this->ensureAdmin();

        User::query()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengguna berhasil ditambahkan.']);

        return to_route('admin.users.index');
    }

    public function edit(User $user): Response
    {
        $this->ensureAdmin();

        return Inertia::render('admin/users/edit', [
            'userData' => $user->only(['id', 'name', 'email', 'role', 'created_at']),
        ]);
    }

    public function update(UpdateAdminUserRequest $request, User $user)
    {
        $this->ensureAdmin();

        $validated = $request->validated();

        if ($request->user()?->id === $user->id && $validated['role'] !== $user->role) {
            throw new HttpException(422, 'Anda tidak dapat mengubah role akun sendiri.');
        }

        if (blank($validated['password'] ?? null)) {
            unset($validated['password']);
        }

        $user->update($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengguna berhasil diperbarui.']);

        return to_route('admin.users.index');
    }

    public function destroy(User $user)
    {
        $this->ensureAdmin();

        if (request()->user()?->id === $user->id) {
            throw new HttpException(422, 'Anda tidak dapat menghapus akun sendiri.');
        }

        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengguna berhasil dihapus.']);

        return back();
    }

    protected function ensureAdmin(): void
    {
        if (! request()->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat mengakses fitur ini.');
        }
    }
}
