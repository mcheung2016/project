angular.module('app')
.factory('UserDashboardService', function($http) {

  const API = 'https://api.example.com/users';

  // fetch all users from api
  // returns a promise so callers can handle async properly
  function getUsers() {
    return $http.get(API)   // ← [1][2]
      .then(function(response) {
        return response.data; // extract actual data from response
      })
      .catch(function(error) {   // ← [3]
        console.error('Failed to fetch users:', error);
        throw error; // propagate error to controller
      });
  }

  // find a single user by id from a given list
  // takes users as input to avoid relying on hidden internal state
  function getUser(users, id) {
    return users.find(function(user) {   // ← [16] (find replaces loop)
      return user.id === id; //  // ← [6] strict equality to avoid type coercion issues
    }) || null; // ← [7] null if not found
  }

  // update a user on the backend
  // returns a promise so ui can react to success or failure
  function updateUser(id, changes) {
    return $http.put(API + '/' + id, changes)   // ← [4]
      .then(function(response) {
        return response.data; // return updated user data
      })
      .catch(function(error) {   // ← [3]
        console.error('Failed to update user:', error);
        throw error;
      });
        //  [5] no extra GET here anymore (removed redundant call)
  }

  // search users by name or email
  // handles case-insensitive matching and null safety
  function searchUsers(users, query) { //  ← [10] users passed as parameter (not internal state)
    query = (query || '').toLowerCase();   // ← [8] normalize query

    if (!query) {
      return users; // return full list if query is empty
    }

    return users.filter(function(user) {  // ← [16]
      var name = (user.name || '').toLowerCase();  // ← [9]
      var email = (user.email || '').toLowerCase();  // ← [9]

      // match if query appears in name or email
      return name.indexOf(query) !== -1 || email.indexOf(query) !== -1;
    });
  }

  // expose public api of the service
  return {
    getUsers: getUsers,
    getUser: getUser,
    updateUser: updateUser,
    searchUsers: searchUsers
  };
});

