# Rewards Documentation

## 1. Reward Calculation Logic Step-by-Step
The reward calculation happens synchronously when an order is placed, via the `calculateOrderReward` function in `rewardService.js`.
1. **Eligibility Check**: If the total order amount is strictly less than Rs. 500, we skip all calculation and return 0 cashback.
2. **Base Cashback**: Calculated as 5% of the `totalAmount`. 
3. **Tier Multiplier**: The base cashback is then multiplied by `2` if the user is `PLATINUM`, `1.5` if `GOLD`, or left at `1` if `SILVER`.
4. **Electronics Bonus**: A flat Rs. 50 is added if the order contains *any* item from the 'Electronics' category.
5. **Same-Category Bonus**: An extra 10% of the *total order amount* is added if all items in the order belong to the same category.
6. **Creation**: If the final calculated cashback > 0, a new `Reward` document is created with the status `PENDING`. 
7. **Confirmation**: A background `node-cron` job runs periodically and updates the status of `PENDING` rewards to `CONFIRMED` exactly 24 hours after their creation date.

## 2. Referral Data Storage
Referral data is stored in the `User` collection.
- `referralCode`: A unique string generated on registration.
- `referredBy`: An ObjectId reference to the `User` who referred them.
- `hasPlacedFirstOrder`: A boolean that tracks if the user has successfully placed their first qualifying order.
- `isReferralDisqualified`: A boolean that permanently disables their ability to yield referral bonuses if their first order was under Rs.300.

## 3. Conflict Rule Decision
**Scenario**: User B was referred by A, AND B has also referred C. B places their OWN qualifying order.
**Decision**: When B places their *own* qualifying order, only **A's** referral bonuses trigger (A gets Rs. 100, B gets Rs. 50). C gets nothing.
**Reasoning**: A referral bonus triggers on the referred person's *first* order. B's order is B's first order, therefore B is the referred party for this specific transaction. C has not placed an order yet. When C finally places their own first qualifying order, C will be the referred party, triggering the bonus for B (the referrer). It is logically incorrect to give C a bonus for B's purchase.

## 4. Walkthrough: First Order of Rs. 299
If a newly referred user places their first order for Rs. 299:
1. `handleReferralBonus` is called.
2. It sees that `user.isReferralDisqualified` is false and `user.hasPlacedFirstOrder` is false.
3. It checks the order amount (299), which is `< 300`.
4. The condition fails, so `user.isReferralDisqualified` is set to `true` and saved to the DB.
5. The function returns without granting any referral rewards to either the referrer or the user. Even if their next order is Rs. 10,000, they remain disqualified because the flag is set.

## 5. Identifying the First Order
An order is identified as someone's first order using the `hasPlacedFirstOrder` and `isReferralDisqualified` boolean flags on the `User` model. When `handleReferralBonus` runs successfully on an order >= Rs.300, it flips `hasPlacedFirstOrder` to `true`. Next time they order, the function returns early. If the first order is < Rs. 300, `isReferralDisqualified` is set to `true`, permanently barring them.

## 6. Expired Rewards on Wallet Reads
Expired rewards are handled dynamically on the fly during the `GET /api/auth/me` route. The `walletBalance` is computed by summing the points of only the `CONFIRMED` rewards where `expiresAt` is strictly greater than the current date. Expired points simply fall out of the filter and are excluded from the user's viewable wallet balance.
