import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export const getDataFromToken = (request: NextRequest) => {
    try {
        const token = request.cookies.get("token")?.value || "";
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string);
        if (typeof decodedToken === "string" || typeof decodedToken.id !== "string") {
            return undefined;
        }
        return decodedToken.id;
    }catch(error) {
        console.error(error);
    }
}

