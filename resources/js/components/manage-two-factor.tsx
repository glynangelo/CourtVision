import { Form } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AlertError from '@/components/alert-error';
import Heading from '@/components/heading';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { disable, enable } from '@/routes/two-factor';

export type Props = {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

export default function ManageTwoFactor(props: Props) {
    const requiresConfirmation = props.requiresConfirmation ?? false;
    const twoFactorEnabled = props.twoFactorEnabled ?? false;

    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
    const prevTwoFactorEnabled = useRef(twoFactorEnabled);

    useEffect(() => {
        if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
            clearTwoFactorAuthData();
        }

        prevTwoFactorEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled, clearTwoFactorAuthData]);

    if (!(props.canManageTwoFactor ?? false)) {
        return null;
    }

    return (
        <div className="space-y-6 rounded-xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
            <Heading
                variant="small"
                title="Two-factor authentication"
                description="Add a one-time code from your authenticator app when you log in."
            />
            {twoFactorEnabled ? (
                <div className="flex flex-col items-start justify-start space-y-4">
                    <p className="text-sm leading-6 text-muted-foreground">
                        Two-factor authentication is active. When you log in,
                        you will be asked for a code from your authenticator
                        app.
                    </p>

                    <div className="w-full space-y-3">
                        <Form {...disable.form()}>
                            {({ processing, errors }) => {
                                const errorMessages = Object.values(
                                    errors,
                                ).filter(
                                    (message): message is string =>
                                        typeof message === 'string' &&
                                        message.length > 0,
                                );

                                return (
                                    <>
                                        <Button
                                            variant="destructive"
                                            type="submit"
                                            disabled={processing}
                                            className="h-auto min-h-11 py-2 whitespace-normal md:h-auto md:min-h-9 md:py-1.5"
                                        >
                                            {processing && <Spinner />}
                                            {processing
                                                ? 'Disabling…'
                                                : 'Disable two-factor authentication'}
                                        </Button>

                                        {errorMessages.length > 0 && (
                                            <AlertError
                                                errors={errorMessages}
                                            />
                                        )}
                                    </>
                                );
                            }}
                        </Form>
                    </div>

                    <TwoFactorRecoveryCodes
                        recoveryCodesList={recoveryCodesList}
                        fetchRecoveryCodes={fetchRecoveryCodes}
                        errors={errors}
                    />
                </div>
            ) : (
                <div className="flex flex-col items-start justify-start space-y-4">
                    <p className="text-sm leading-6 text-muted-foreground">
                        When two-factor authentication is on, logging in
                        requires a code from your authenticator app in addition
                        to your password.
                    </p>

                    <div>
                        {hasSetupData ? (
                            <Button onClick={() => setShowSetupModal(true)}>
                                <ShieldCheck aria-hidden="true" />
                                Continue setup
                            </Button>
                        ) : (
                            <Form
                                {...enable.form()}
                                onSuccess={() => setShowSetupModal(true)}
                            >
                                {({ processing, errors }) => {
                                    const errorMessages = Object.values(
                                        errors,
                                    ).filter(
                                        (message): message is string =>
                                            typeof message === 'string' &&
                                            message.length > 0,
                                    );

                                    return (
                                        <div className="space-y-3">
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="h-auto min-h-11 py-2 whitespace-normal md:h-auto md:min-h-9 md:py-1.5"
                                            >
                                                {processing && <Spinner />}
                                                {processing
                                                    ? 'Preparing…'
                                                    : 'Enable two-factor authentication'}
                                            </Button>

                                            {errorMessages.length > 0 && (
                                                <AlertError
                                                    errors={errorMessages}
                                                />
                                            )}
                                        </div>
                                    );
                                }}
                            </Form>
                        )}
                    </div>
                </div>
            )}

            <TwoFactorSetupModal
                isOpen={showSetupModal}
                onClose={() => setShowSetupModal(false)}
                requiresConfirmation={requiresConfirmation}
                twoFactorEnabled={twoFactorEnabled}
                qrCodeSvg={qrCodeSvg}
                manualSetupKey={manualSetupKey}
                clearSetupData={clearSetupData}
                fetchSetupData={fetchSetupData}
                errors={errors}
            />
        </div>
    );
}
