import { getSession } from "@/lib/session"
import Link from "next/link";

const ScanCheckInLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/scan"}>Training Check-In</Link>
                </>
            )}
        </div>
    );
}

export default ScanCheckInLink;
