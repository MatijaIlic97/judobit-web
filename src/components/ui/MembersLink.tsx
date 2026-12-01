import { getSession } from "@/lib/session";
import Link from "next/link";
import React from "react";

const MembersLink = async () => {
  const session = await getSession();
  return (
    <div className="flex items-center">
      {!session || !session.user ? (
        <>
        </>
      ) : (
        <>
          <Link href={"/members"}>Members</Link>
        </>
      )}
    </div>
  );
};

export default MembersLink;