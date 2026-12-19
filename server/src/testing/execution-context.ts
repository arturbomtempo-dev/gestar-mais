import { ExecutionContext } from '@nestjs/common';

export function createHandler(): () => void {
    return () => undefined;
}

export function createHttpContext(
    request: Record<string, unknown>,
    handler: () => void = createHandler(),
    controller: object = class {}
): ExecutionContext {
    return {
        getHandler: () => handler,
        getClass: () => controller,
        switchToHttp: () => ({
            getRequest: () => request,
            getResponse: () => ({}),
            getNext: () => undefined,
        }),
    } as unknown as ExecutionContext;
}

export const allowGuard = { canActivate: () => true };
