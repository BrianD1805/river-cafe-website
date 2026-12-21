import Image from "next/image";
import Link from "next/link";
import { logout } from "./actions";

export function AdminShell({title,subtitle,active,children}:{title:string;subtitle?:string;active:"overview"|"menu"|"specials";children:React.ReactNode}) {
  return <>
    <header className="rc-admin-header">
      <Link href="/admin" className="rc-admin-brand"><Image src="/images/logo.png" width={35} height={60} alt="" unoptimized/><span>The River Café <small>Administration</small></span></Link>
      <nav aria-label="Administration">
        <Link href="/admin" aria-current={active==="overview"?"page":undefined}>Overview</Link>
        <Link href="/admin/menu" aria-current={active==="menu"?"page":undefined}>Menu</Link>
        <Link href="/admin/specials" aria-current={active==="specials"?"page":undefined}>Weekly Specials</Link>
      </nav>
      <div className="rc-admin-header-actions"><Link href="/menu" target="_blank" rel="noopener noreferrer">View menu</Link><form action={logout}><button className="rc-admin-secondary" type="submit">Sign out</button></form></div>
    </header>
    <div className="rc-admin-content">
      <div className="rc-admin-title"><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>
      {children}
    </div>
  </>;
}
export function Feedback({message,error}:{message?:string;error?:string}) {
  return <>{message&&<p className="rc-admin-feedback rc-admin-success" role="status">{message}</p>}{error&&<p className="rc-admin-feedback rc-admin-error" role="alert">{error}</p>}</>;
}
export function PriceText({prices}:{prices:string[]}) {
  return <span className="rc-admin-item-price">{prices.length?prices.join(" · "):"See details"}</span>;
}
