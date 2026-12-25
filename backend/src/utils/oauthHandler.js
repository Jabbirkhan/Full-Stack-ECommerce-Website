import { User } from "../models/userModel.js";

const oAuthHandler = async ({ provider, providerId, name, email, avatar }) => {
    let user;

    // 1. Find existing OAuth user
    user = await User.findOne({ providerId, provider });

    if (user) {
        return user;
    }

    // 2. Find existing account by email
    if (email) {
        user = await User.findOne({ email: email.toLowerCase() });

        if (user) {
            // Only link accounts when ownership is verified
            // and your account-linking policy permits it.
            user.provider = provider;
            user.providerId = providerId;
            // user.avatar = avatar;

            await user.save();

            return user;
        }
    }

    // 3. Create new OAuth user
    user = await User.create({
        name,
        email: email?.toLowerCase(),
        provider,
        providerId,
        // avatar,
    });

    return user;
};

export default oAuthHandler;