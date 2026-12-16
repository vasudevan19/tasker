<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskOwnershipTest extends TestCase
{
    use RefreshDatabase;

    public function test_task_creation_associates_the_task_with_the_authenticated_user(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'api')
            ->withCsrfToken()
            ->postJson('/api/tasks', ['task' => 'My new task'])
            ->assertCreated();

        $this->assertDatabaseHas('tasks', [
            'task' => 'My new task',
            'created_by' => $user->id,
        ]);
    }

    public function test_task_list_only_contains_tasks_created_by_the_authenticated_user(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $ownedTask = Task::create([
            'task' => 'My task',
            'created_by' => $user->id,
        ]);
        $otherTask = Task::create([
            'task' => 'Another user task',
            'created_by' => $otherUser->id,
        ]);

        $response = $this->actingAs($user, 'api')->getJson('/api/tasks');

        $response->assertOk()
            ->assertJsonMissing(['id' => $otherTask->id]);

        $taskIds = collect($response->json('tasks'))
            ->flatMap(fn (array $group) => $group['tasks'])
            ->pluck('id')
            ->all();

        $this->assertSame([$ownedTask->id], $taskIds);
    }

    public function test_user_cannot_read_update_delete_or_change_status_of_another_users_task(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $task = Task::create([
            'task' => 'Private task',
            'created_by' => $otherUser->id,
        ]);

        $this->actingAs($user, 'api');

        $this->getJson("/api/task/{$task->id}")->assertNotFound();
        $this->withCsrfToken()
            ->putJson("/api/task/{$task->id}", ['task' => 'Changed task'])
            ->assertNotFound();
        $this->withCsrfToken()->deleteJson("/api/task/{$task->id}")->assertNotFound();
        $this->withCsrfToken()
            ->patchJson("/api/task/status/{$task->id}", ['is_completed' => true])
            ->assertNotFound();

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
            'task' => 'Private task',
            'is_completed' => false,
        ]);
    }

    private function withCsrfToken(): static
    {
        $token = 'task-ownership-test-csrf-token';

        return $this->withUnencryptedCookie('tasker_csrf', $token)
            ->withHeader('X-CSRF-TOKEN', $token);
    }
}
