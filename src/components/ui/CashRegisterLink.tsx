import { getSession } from "@/lib/session"
import Link from "next/link";

const CashRegisterLink = async () => {
    const session = await getSession();
    return (
        <div className="flex items-center">
            {!session || !session.user ? (
                <>
                </>
            ) : (
                <>
                    <Link href={"/cash-registers"}>Cash Registers</Link>
                </>
            )}
        </div>
    );
}

export default CashRegisterLink;