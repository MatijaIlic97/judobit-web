import { getSession } from "@/lib/session"
import Link from "next/link";

const DebtLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/debt"}>Debt</Link>
                </>
            )}
        </div>
    );
}

export default DebtLink;
