<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Mews\Purifier\Facades\Purifier;
use OpenAI\Laravel\Facades\OpenAI;
use Symfony\Component\HttpFoundation\Response;

class AiTaskController extends Controller
{
    public function polishText(Request $request)
    {
        $validated = Validator::make($request->only('transcript'), [
            'transcript' => 'required|string|max:1000',
        ])->validate();

        try {
            $result = OpenAI::chat()->create([
                'model' => 'openai/gpt-oss-20b',
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are a helpful writing assistant. Clean up the following raw speech transcript. '
                            . 'Remove all filler words (um, uh, like, you know), fix any grammar mistakes, and rewrite it '
                            . 'into a clear, concise sentence or task description. Return only the cleaned text.',
                    ],
                    ['role' => 'user', 'content' => $validated['transcript']],
                ],
            ]);
            $cleanedText = trim($result->choices[0]->message->content ?? '');

            return response()->json([
                'status' => 'success',
                'message' => 'Transcript polished successfully.',
                'cleaned_text' => $cleanedText,
            ], Response::HTTP_OK);
        } catch (\Throwable $e) {
            Log::error('OpenAI polishText failed', ['error' => $e->getMessage()]);

            return response()->json([
                'status' => 'error',
                'message' => 'Could not polish the transcript.',
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }
    }

    public function store(Request $request)
    {
        $authUser = Auth::user();
        $validated = Validator::make($request->only('text'), [
            'text' => 'required|string',
        ])->validate();

        Task::create([
            'task' => Purifier::clean($validated['text']),
            'created_by' => $authUser->id,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Task created successfully.',
        ], Response::HTTP_CREATED);
    }
}
