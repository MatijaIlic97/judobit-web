import { getSession } from "@/lib/session"
import Link from "next/link";

const PaymentsLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/payments"}>Payments</Link>
                </>
            )}
        </div>
    );
}

export default PaymentsLink;