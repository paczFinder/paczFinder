package com.delivery.resource;

import com.delivery.dto.AssignCourierRequest;
import com.delivery.dto.CreateVehicleRequest;
import com.delivery.dto.PaginatedResponse;
import com.delivery.dto.VehicleFilter;
import com.delivery.dto.VehicleResponse;
import com.delivery.service.VehicleService;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.jwt.JsonWebToken;

import java.util.List;

@RolesAllowed({"ADMIN", "DISPATCHER"})
@Path("/vehicles")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class VehicleResource {

    private final VehicleService vehicleService;
    private final SecurityIdentity identity;
    private final JsonWebToken jwt;

    public VehicleResource(VehicleService vehicleService, SecurityIdentity identity, JsonWebToken jwt) {
        this.vehicleService = vehicleService;
        this.identity = identity;
        this.jwt = jwt;
    }

    @GET
    @Path("/my")
    @RolesAllowed("COURIER")
    public List<VehicleResponse> findMine() {
        return vehicleService.findByCourier(currentUserId());
    }

    @GET
    public PaginatedResponse<VehicleResponse> findAll(
            @QueryParam("page") @DefaultValue("0") int page,
            @QueryParam("size") @DefaultValue("20") int size,
            @QueryParam("search") String search,
            @QueryParam("active") Boolean active,
            @QueryParam("hasCourier") Boolean hasCourier,
            @QueryParam("sort") @DefaultValue("id")
            @Pattern(regexp = "id|registrationNumber|capacity",
                    message = "Cannot sort by this field. Allowed: id, registrationNumber, capacity") String sort,
            @QueryParam("direction") @DefaultValue("asc")
            @Pattern(regexp = "(?i)asc|desc", message = "Sort direction must be 'asc' or 'desc'") String direction
    ) {
        return vehicleService.findAll(page, size, new VehicleFilter(search, active, hasCourier, sort, direction));
    }

    @GET
    @Path("/{id}")
    public VehicleResponse findById(@PathParam("id") Long id) {
        return vehicleService.findById(id);
    }

    @POST
    public Response create(@Valid CreateVehicleRequest request) {
        VehicleResponse vehicle = vehicleService.create(request);

        return Response.status(Response.Status.CREATED)
                .entity(vehicle)
                .build();
    }

    @PUT
    @Path("/{id}")
    public VehicleResponse update(
            @PathParam("id") Long id,
            @Valid CreateVehicleRequest request
    ) {
        return vehicleService.update(id, request);
    }

    @PATCH
    @Path("/{id}/courier")
    public VehicleResponse assignCourier(
            @PathParam("id") Long id,
            @Valid AssignCourierRequest request
    ) {
        return vehicleService.assignCourier(id, request);
    }

    @DELETE
    @Path("/{id}/courier")
    public VehicleResponse unassignCourier(@PathParam("id") Long id) {
        return vehicleService.unassignCourier(id);
    }

    @DELETE
    @Path("/{id}/deactivate")
    public Response deactivate(@PathParam("id") Long id) {
        vehicleService.deactivate(id);
        return Response.noContent().build();
    }

    @PATCH
    @Path("/{id}/activate")
    public Response activate(@PathParam("id") Long id) {
        vehicleService.activate(id);
        return Response.noContent().build();
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        vehicleService.delete(id);
        return Response.noContent().build();
    }

    private String currentUserId() {
        String subject = jwt.getSubject();
        return subject != null ? subject : identity.getPrincipal().getName();
    }
}