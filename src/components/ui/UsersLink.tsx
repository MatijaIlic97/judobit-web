import { getSession } from "@/lib/session"
import Link from "next/link";

const UsersLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/users"}>Users</Link>
                </>
            )}
        </div>
    );
}

export default UsersLink;