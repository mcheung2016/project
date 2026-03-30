angular.module('app')
.controller('UserDashboardController', function($scope, UserDashboardService) {

  // ui state
  // users: full dataset
  // filteredUsers: list shown in ui
  // loading: indicates data is being fetched
  // error: holds error message for display
  $scope.users = [];
  $scope.filteredUsers = [];
  $scope.loading = true;   // ← [12]
  $scope.error = null;  // ← [13]

  // initialize controller data
  // fix: wait for async service call before populating ui
  function init() {
    UserDashboardService.getUsers()
      .then(function(users) {    // ← [11]
        // store full dataset
        $scope.users = users;

        // initialize filtered list with full dataset
        $scope.filteredUsers = users;
      })
      .catch(function() {
        // set error state for ui feedback
        $scope.error = 'Failed to load users.';   // ← [13]
      })
      .finally(function() {
        // stop loading regardless of success or failure
        $scope.loading = false;   // ← [12]
      });
  }

  // triggered when user types in search input
  // uses service's pure search function
  $scope.onSearch = function() {
    $scope.filteredUsers = UserDashboardService.searchUsers(
      $scope.users,   // ← [10]
      $scope.searchQuery
    );
      // [15] run on every keystroke
  };

  // promote a user to admin
  $scope.makeAdmin = function(user) {
    // reset previous error state
    $scope.error = null;

    UserDashboardService.updateUser(user.id, { role: 'admin' })
      .then(function(updatedUser) {   // ← [4]
        // update ui without refetching all users
        // fallback in case api does not return full updated object
        if (updatedUser && updatedUser.role) {
          user.role = updatedUser.role;
        } else {
          user.role = 'admin';
        }
          //  [5] local upadte instead of refetch
      })
      .catch(function() {
        // show error message if update fails
        $scope.error = 'Failed to update user.';   // ← [13]
      });
  };

  // run initialization on controller load
  init();   // ← [11]
});