import { getSession } from "@/lib/session";
import Link from "next/link";
import React from "react";

const ChildrenLink = async () => {
  const session = await getSession();
  return (
    <div className="flex items-center">
      {!session || !session.user ? (
        <></>
      ) : (
        <>
          <Link href={"/children"}>My Children</Link>
        </>
      )}
    </div>
  );
};

export default ChildrenLink;
