declare global {
  namespace Express {
    interface Request {
      authUser?: {
        id: string;
        role: "USER" | "ADMIN";
      };
    }
  }
}

export {};
