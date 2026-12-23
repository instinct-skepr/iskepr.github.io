import Link from "next/link";

/**
 * Internal link. Navigation is plain Next.js routing: the old version showed a
 * full-screen overlay and waited 300ms before pushing, which delayed every
 * click and broke ctrl/cmd+click. `title` is still accepted so call sites that
 * pass it keep working; it is not used.
 */
export default function TLink({ href, children, title, ...props }) {
    return (
        <Link href={href} {...props}>
            {children}
        </Link>
    );
}
