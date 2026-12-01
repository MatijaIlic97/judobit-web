import { getSession } from "@/lib/session";
import Link from "next/link";

const AccountLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/account"}>My Account</Link>
                </>
            )}
        </div>
    );
}

export default AccountLink;
