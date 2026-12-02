import { apiRequest } from "./authApi";

/** Kurier z auth-service (GET /api/users/couriers); keycloakId = courierKeycloakId w pojazdach i kursach. */
export interface Courier {
    keycloakId: string;
    name: string;
    surname: string;
    email: string;
}

export type CourierMap = ReadonlyMap<string, Courier>;

export const getCouriers = () => apiRequest<Courier[]>("/api/users/couriers");

/** "Imię Nazwisko" — do pola tekstowego (np. wybrany kurier w Autocomplete). */
export const courierLabel = (courier: Courier): string => `${courier.name} ${courier.surname}`;

export const toCourierMap = (couriers: Courier[]): CourierMap =>
    new Map(couriers.map((c) => [c.keycloakId, c]));
