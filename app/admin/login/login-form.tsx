"use client";
import { useActionState } from "react";
import { login, type ActionState } from "../actions";
export default function LoginForm() {
  const [state,action,pending] = useActionState(login,{} as ActionState);
  return <form action={action} className="rc-admin-form">
    <label>Email address<input type="email" name="email" autoComplete="username" required maxLength={320}/></label>
    <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={1024}/></label>
    {state.error&&<p className="rc-admin-feedback rc-admin-error" role="alert">{state.error}</p>}
    <button type="submit" className="rc-admin-primary" disabled={pending}>{pending?"Signing in…":"Sign in"}</button>
  </form>;
}
