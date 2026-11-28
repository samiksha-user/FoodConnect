DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'FoodDonationStatus') THEN
    CREATE TYPE "FoodDonationStatus" AS ENUM (
      'available',
      'reserved',
      'expired',
      'completed',
      'cancelled'
    );
  END IF;
END
$$;

ALTER TABLE "FoodDonation" ALTER COLUMN "status" DROP DEFAULT;

UPDATE "FoodDonation"
SET "status" = CASE
  WHEN lower("status") IN ('approved', 'accepted', 'reserved', 'claimed') THEN 'reserved'
  WHEN lower("status") = 'completed' THEN 'completed'
  WHEN lower("status") = 'expired' THEN 'expired'
  WHEN lower("status") IN ('cancelled', 'canceled') THEN 'cancelled'
  ELSE 'available'
END;

ALTER TABLE "FoodDonation"
ALTER COLUMN "status" TYPE "FoodDonationStatus"
USING "status"::"FoodDonationStatus";

ALTER TABLE "FoodDonation"
ALTER COLUMN "status" SET DEFAULT 'available';

ALTER TABLE "FoodDonation"
ALTER COLUMN "status" SET NOT NULL;
