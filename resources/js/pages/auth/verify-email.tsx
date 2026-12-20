// Components
import { Form, Head } from '@inertiajs/react';
import AlertError from '@/components/alert-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <>
            <Head title="Email verification" />

            {status === 'verification-link-sent' && (
                <div
                    role="status"
                    className="mb-4 rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-center text-sm font-medium text-success"
                >
                    A new verification link has been sent to your email address.
                </div>
            )}

            <Form {...send.form()} className="space-y-6 text-center">
                {({ processing, errors }) => {
                    const errorMessages = Object.values(errors).filter(
                        (message): message is string =>
                            typeof message === 'string' && message.length > 0,
                    );

                    return (
                        <>
                            {errorMessages.length > 0 && (
                                <AlertError errors={errorMessages} />
                            )}

                            <Button disabled={processing} variant="secondary">
                                {processing && <Spinner />}
                                {processing
                                    ? 'Sending…'
                                    : 'Resend verification email'}
                            </Button>

                            <TextLink
                                href={logout()}
                                className="mx-auto block text-sm"
                            >
                                Log out
                            </TextLink>
                        </>
                    );
                }}
            </Form>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Check your inbox',
    description:
        'We sent a verification link to your email address. Open it to activate your workspace. If it does not arrive, check your spam folder or resend it below.',
};
