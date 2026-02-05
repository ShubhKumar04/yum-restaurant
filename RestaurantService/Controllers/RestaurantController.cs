using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantService.Data;
using RestaurantService.Models;

namespace RestaurantService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RestaurantController : ControllerBase
    {
        private readonly RestaurantDbContext _context;

        public RestaurantController(RestaurantDbContext context)
        {
            _context = context;
        }

        // 1. Public: Get All Active Restaurants
        // This is what your Angular "Select Restaurant" dropdown will call.
        [HttpGet]
        public async Task<IActionResult> GetAllRestaurants()
        {
            var restaurants = await _context.Restaurants
                                            .Where(r => r.IsActive == true)
                                            .ToListAsync();
            return Ok(restaurants);
        }

        // 2. Admin: Create a New Restaurant
        // (Optional, but good so you don't have to use SQL manually later)
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> AddRestaurant([FromBody] Restaurant restaurant)
        {
            restaurant.IsActive = true;
            _context.Restaurants.Add(restaurant);
            await _context.SaveChangesAsync();
            return Ok(restaurant);
        }

        // 3. Admin: Delete (Soft Delete) a Restaurant
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRestaurant(int id)
        {
            var restaurant = await _context.Restaurants.FindAsync(id);
            if (restaurant == null) return NotFound();

            restaurant.IsActive = false; // Soft delete
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Restaurant deactivated" });
        }
    }
}