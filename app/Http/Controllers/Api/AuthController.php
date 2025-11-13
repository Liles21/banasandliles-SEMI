<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name'=>'required|string|max:255',
            'email'=>'required|email|unique:users,email',
            'password'=>'required|min:6|confirmed'
        ]);

        $user = User::create([
            'name'=>$data['name'],
            'email'=>$data['email'],
            'password'=>bcrypt($data['password']),
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json(['user'=>$user,'token'=>$token],201);
    }

    public function login(Request $request)
    {
        $request->validate(['email'=>'required|email','password'=>'required']);

        // Debug logging to help trace failed login attempts (dev only)
        Log::info('Login attempt', ['email' => $request->email]);

        $user = User::where('email',$request->email)->first();
        Log::info('Login user found', ['email' => $request->email, 'user_exists' => (bool)$user, 'user_id' => $user? $user->id : null]);

        $check = $user ? Hash::check($request->password, $user->password) : false;
        Log::info('Password check', ['email' => $request->email, 'result' => $check]);

        if(!$user || !$check){
            Log::warning('Login failed', ['email' => $request->email]);
            throw ValidationException::withMessages(['email' => ['The provided credentials are incorrect.']]);
        }

        // Revoke old tokens if desired: $user->tokens()->delete();

        $token = $user->createToken('api-token')->plainTextToken;
        return response()->json(['user'=>$user,'token'=>$token]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message'=>'Logged out']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();
        // Only allow changing the name; keep email unchanged
        $data = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $user->name = $data['name'];
        $user->save();
        return response()->json(['message' => 'Profile updated', 'user' => $user]);
    }

    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'new_password' => 'required|min:6|confirmed',
        ]);

        $user = $request->user();

        if (!\Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Current password incorrect'], 422);
        }

        $user->update(['password' => bcrypt($request->new_password)]);
        return response()->json(['message' => 'Password changed successfully']);
    }
}
