-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Interior" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" VARCHAR(500) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Interior_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FavoriteInterior" (
    "userId" TEXT NOT NULL,
    "interiorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoriteInterior_pkey" PRIMARY KEY ("userId","interiorId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "FavoriteInterior_interiorId_idx" ON "FavoriteInterior"("interiorId");

-- AddForeignKey
ALTER TABLE "FavoriteInterior" ADD CONSTRAINT "FavoriteInterior_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FavoriteInterior" ADD CONSTRAINT "FavoriteInterior_interiorId_fkey" FOREIGN KEY ("interiorId") REFERENCES "Interior"("id") ON DELETE CASCADE ON UPDATE CASCADE;
